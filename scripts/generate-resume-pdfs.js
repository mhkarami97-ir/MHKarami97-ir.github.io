import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const TARGETS = [
  { route: '/resume', file: 'resume.pdf' },
  { route: '/en/resume', file: 'resume-en.pdf' },
];

function findBrowser() {
  const envPath = process.env.CHROME_PATH;
  if (envPath) {
    if (fs.existsSync(envPath)) return envPath;
    throw new Error(`CHROME_PATH does not exist: ${envPath}`);
  }

  if (process.platform === 'win32') {
    const candidates = [
      path.join(
        process.env.PROGRAMFILES || 'C:\\Program Files',
        'Google',
        'Chrome',
        'Application',
        'chrome.exe',
      ),
      path.join(
        process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)',
        'Google',
        'Chrome',
        'Application',
        'chrome.exe',
      ),
      path.join(
        process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)',
        'Microsoft',
        'Edge',
        'Application',
        'msedge.exe',
      ),
      path.join(
        process.env.PROGRAMFILES || 'C:\\Program Files',
        'Microsoft',
        'Edge',
        'Application',
        'msedge.exe',
      ),
    ];
    return candidates.find((candidate) => fs.existsSync(candidate));
  }

  if (process.platform === 'darwin') {
    const candidates = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ];
    return candidates.find((candidate) => fs.existsSync(candidate));
  }

  const commands = [
    'google-chrome',
    'google-chrome-stable',
    'chromium',
    'chromium-browser',
    'microsoft-edge',
  ];
  for (const command of commands) {
    const result = spawnSync('which', [command], { encoding: 'utf-8' });
    if (result.status === 0 && result.stdout.trim()) {
      return result.stdout.trim();
    }
  }

  const candidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function resolveDistFile(urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }

  const candidates = [
    path.join(distDir, pathname),
    path.join(distDir, pathname, 'index.html'),
    path.join(distDir, `${pathname}.html`),
  ];

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    const isInsideDist =
      resolved === distDir || resolved.startsWith(`${distDir}${path.sep}`);
    if (
      isInsideDist &&
      fs.existsSync(resolved) &&
      fs.statSync(resolved).isFile()
    ) {
      return resolved;
    }
  }

  return null;
}

function startStaticServer() {
  const server = http.createServer((request, response) => {
    const filePath = resolveDistFile(request.url || '/');

    if (!filePath) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const contentType =
      MIME_TYPES[path.extname(filePath).toLowerCase()] ||
      'application/octet-stream';
    response.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(response);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, port: address.port });
    });
  });
}

function countPdfPages(pdfPath) {
  const content = fs.readFileSync(pdfPath).toString('latin1');
  return (content.match(/\/Type\s*\/Page[^s]/g) || []).length;
}

function formatBrowserOutput(stderr) {
  const trimmed = stderr.trim();
  return trimmed ? `\nBrowser output:\n${trimmed}` : '';
}

function waitForFile(filePath, timeoutMs) {
  const deadline = Date.now() + timeoutMs;

  return new Promise((resolve) => {
    const check = () => {
      try {
        const stats = fs.statSync(filePath);
        if (stats.size > 0) {
          resolve(true);
          return;
        }
      } catch {
        // The browser may still be writing the PDF to disk.
      }

      if (Date.now() >= deadline) {
        resolve(false);
        return;
      }

      setTimeout(check, 100);
    };

    check();
  });
}

const PRINT_ATTEMPTS = [
  { virtualTimeBudget: true, extraArgs: [] },
  {
    virtualTimeBudget: false,
    extraArgs: ['--run-all-compositor-stages-before-draw'],
  },
  { virtualTimeBudget: false, extraArgs: [] },
];

function buildPrintArgs(url, outputPath, profileDir, attempt) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    ...(attempt.virtualTimeBudget ? ['--virtual-time-budget=8000'] : []),
    '--no-pdf-header-footer',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    ...attempt.extraArgs,
    `--user-data-dir=${profileDir}`,
    `--print-to-pdf=${outputPath}`,
  ];

  if (process.env.CI || process.getuid?.() === 0) args.unshift('--no-sandbox');

  args.push(url);
  return args;
}

function printPdf(browser, url, outputPath, profileDir, attempt) {
  fs.rmSync(outputPath, { force: true });
  const args = buildPrintArgs(url, outputPath, profileDir, attempt);

  return new Promise((resolve, reject) => {
    const child = spawn(browser, args, {
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    let timedOut = false;

    child.stderr?.on('data', (chunk) => {
      stderr = `${stderr}${chunk}`.slice(-4000);
    });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, 60000);

    child.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.once('exit', async (code) => {
      clearTimeout(timer);

      if (timedOut) {
        reject(new Error(`Browser timed out while printing ${url}`));
        return;
      }

      if (code !== 0) {
        reject(
          new Error(
            `Browser exited with code ${code} for ${url}${formatBrowserOutput(stderr)}`,
          ),
        );
        return;
      }

      if (await waitForFile(outputPath, 5000)) {
        resolve();
        return;
      }

      reject(
        new Error(
          `PDF was not created: ${outputPath} (browser: ${browser})${formatBrowserOutput(stderr)}`,
        ),
      );
    });
  });
}

async function printPdfWithRetries(browser, url, outputPath, tempDir, target) {
  let lastError;

  for (const [attemptIndex, attempt] of PRINT_ATTEMPTS.entries()) {
    const profileDir = path.join(
      tempDir,
      `profile-${target}-${attemptIndex + 1}`,
    );
    fs.mkdirSync(profileDir, { recursive: true });

    try {
      await printPdf(browser, url, outputPath, profileDir, attempt);
      return;
    } catch (error) {
      lastError = error;

      if (attemptIndex < PRINT_ATTEMPTS.length - 1) {
        console.warn(
          `[resume-pdf] Attempt ${attemptIndex + 1} failed for ${url}: ${error.message}. Retrying...`,
        );
      }
    }
  }

  throw lastError;
}

async function main() {
  if (!fs.existsSync(distDir)) {
    throw new Error('dist directory not found. Run vite build first.');
  }

  const browser = findBrowser();
  if (!browser) {
    throw new Error(
      'No Chrome/Chromium/Edge browser found. Set CHROME_PATH to a browser executable.',
    );
  }

  const { server, port } = await startStaticServer();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-pdf-'));
  console.log(`[resume-pdf] Using browser: ${browser}`);

  try {
    for (const target of TARGETS) {
      const outputPath = path.join(tempDir, target.file);
      const url = `http://127.0.0.1:${port}${target.route}`;

      await printPdfWithRetries(browser, url, outputPath, tempDir, target.file);

      const pages = countPdfPages(outputPath);
      if (pages !== 1) {
        throw new Error(
          `${target.file} has ${pages} pages; expected exactly 1 page.`,
        );
      }

      fs.copyFileSync(outputPath, path.join(publicDir, target.file));
      fs.copyFileSync(outputPath, path.join(distDir, target.file));
      console.log(
        `[resume-pdf] Generated ${target.file} (${pages} page) from ${target.route}`,
      );
    }
  } finally {
    server.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`[resume-pdf] ${error.message}`);
  process.exit(1);
});

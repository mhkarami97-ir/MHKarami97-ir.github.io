/*!
 * MHKarami floating app presentation banner.
 * Loaded automatically by /widgets/app-banner.js; all app copy lives inside this file.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__mhkaramiAppBannerWidgetLoaded) return;
  window.__mhkaramiAppBannerWidgetLoaded = true;

  var currentScript = document.currentScript;
  var scriptSrc =
    (currentScript && currentScript.src) ||
    'https://mhkarami97.ir/widgets/app-banner.widget.js';
  var assetOrigin = 'https://mhkarami97.ir';
  try {
    assetOrigin = new URL(scriptSrc, window.location.href).origin;
  } catch (error) {
    // Keep the production origin when URL parsing is unavailable.
  }

  var APPS_PAGE_URL = assetOrigin + '/apps';
  var STORAGE_KEY = 'mhkarami97_app_banner_dismissed_until';
  var LAST_APP_KEY = 'mhkarami97_app_banner_last_app';
  var COOKIE_NAME = 'mhk_app_banner_off';
  var DISMISS_MS = 5 * 60 * 60 * 1000;
  var SHOW_DELAY_MS = 1000;
  var CLOSE_COOLDOWN_MS = 3000;
  var MOBILE_QUERY = '(max-width: 768px) and (pointer: coarse)';
  var RING_RADIUS = 16;
  var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  var APPS = [
    {
      slug: 'mhk.webtools',
      name: 'جعبه ابزار',
      icon: '/icons/app/01.png',
      desc: 'جعبه ابزار کاربردی با بیش از ۶۰ ابزار، کاملاً آفلاین و بدون ارسال داده به سرور',
      pitch:
        'بیش از ۶۰ ابزار کاربردی در یک اپ آفلاین؛ سریع، چندزبانه و با ذخیره‌ی امن داده‌ها روی دستگاه خودتان.',
    },
    {
      slug: 'mhk.sport',
      name: 'بدن ساز',
      icon: '/icons/app/02.png',
      desc: 'مجموعه‌ی حرکات بدنسازی با انیمیشن، توضیح گام‌به‌گام و ثبت پیشرفت تمرین',
      pitch:
        'برنامه‌ی تمرینی شخصی‌تان را با انیمیشن حرکات، آموزش گام‌به‌گام و نمودار پیشرفت بسازید.',
    },
    {
      slug: 'mhk.calender',
      name: 'تقویم شمسی',
      icon: '/icons/app/04.png',
      desc: 'تقویم شمسی هوشمند با مناسبت‌ها، اوقات شرعی، تبدیل تاریخ و محاسبه‌ی سن',
      pitch:
        'تاریخ شمسی، میلادی و قمری، مناسبت‌ها، اوقات شرعی و محاسبه‌ی سن؛ همه در یک تقویم فارسی و آفلاین.',
    },
    {
      slug: 'mhk.shirdalmarket',
      name: 'شیردال مارکت',
      icon: '/icons/app/05.png',
      desc: 'فروشگاه آنلاین صنایع دستی ایرانی؛ فرش، گبه، سفال، منبت و خاتم',
      pitch:
        'فرش، گبه، سفال، منبت و خاتم را از میان صنایع دستی ایرانی انتخاب کنید؛ خرید آنلاین با جستجو و دسته‌بندی دقیق.',
    },
    {
      slug: 'mhk.finance',
      name: 'مدیریت مالی من',
      icon: '/icons/app/06.png',
      desc: 'مدیریت دخل و خرج شخصی با تقویم شمسی، چند کیف پول و گزارش نموداری',
      pitch:
        'درآمد و هزینه‌ها را با چند کیف پول ثبت کنید و گزارش‌های نموداری را کنار تقویم شمسی ببینید.',
    },
    {
      slug: 'mhk.task',
      name: 'یادآور کارها',
      icon: '/icons/app/07.png',
      desc: 'مدیریت و یادآوری کارها با تقویم شمسی؛ بدون ثبت‌نام و ارسال داده',
      pitch:
        'کارها را اولویت‌بندی کنید، تکرار روزانه و هفتگی بسازید و بدون ثبت‌نام یا ارسال داده، کارها را به‌موقع انجام دهید.',
    },
    {
      slug: 'mhk.chavooshan',
      name: 'چاوشان',
      icon: '/icons/app/08.png',
      desc: 'پیدا کردن لیدر و آژانس معتبر سفر در شهرهای ایران، با مقایسه و امتیاز کاربران',
      pitch:
        'لیدر و آژانس معتبر سفر را در شهرهای ایران پیدا و مقایسه کنید و تجربه‌ی کاربران را ببینید.',
    },
    {
      slug: 'mhk.zolfdota',
      name: 'زلف دوتا',
      icon: '/icons/app/09.png',
      desc: 'مدیریت سفارش، مشتریان و لینک پیگیری لحظه‌ای برای فروشگاه‌های شبکه‌های اجتماعی',
      pitch:
        'سفارش‌ها، مشتریان و محصولات فروشگاه شبکه‌های اجتماعی‌تان را یک‌جا مدیریت کنید و لینک پیگیری لحظه‌ای برای هر سفارش بسازید.',
    },
    {
      slug: 'mhk.dorgardoon',
      name: 'دورگردون',
      icon: '/icons/app/10.png',
      desc: 'رزرو نوبت آنلاین از آرایشگاه، کلینیک و سالن ورزشی با تقویم شمسی، بدون تماس تلفنی',
      pitch:
        'از آرایشگاه و کلینیک تا سالن ورزشی، نوبت‌تان را آنلاین و با تقویم شمسی رزرو کنید؛ بدون تماس تلفنی.',
    },
    {
      slug: 'mhk.checklist',
      name: 'چک لیست هوشمند',
      icon: '/icons/app/11.png',
      desc: 'چک‌لیست‌های آماده و شخصی برای سفر، کار و زندگی؛ آفلاین با پشتیبان JSON',
      pitch:
        'بیش از ۱۷ چک‌لیست آماده برای سفر، کار، خودرو و امنیت دیجیتال؛ آفلاین، با امکان ساخت چک‌لیست شخصی و پشتیبان JSON.',
    },
    {
      slug: 'mhk.molkrey',
      name: 'ملک ری',
      icon: '/icons/app/12.png',
      desc: 'مدیریت شارژ، رسید، تعمیرات و رأی‌گیری ساختمان‌های مسکونی و اداری',
      pitch:
        'شارژ، رسید، تعمیرات و رأی‌گیری ساختمان را مدیریت کنید و صندوق و گزارش مالی ساختمان را منظم نگه دارید.',
    },
    {
      slug: 'mhk.zoorvan',
      name: 'زروان',
      icon: '/icons/app/13.png',
      desc: 'ثبت، مرور و جست‌وجوی تجربه‌های واقعی مردم از کار، خرید، سفر و خدمات',
      pitch:
        'تجربه‌های واقعی مردم از کار، خرید، سفر و خدمات را ثبت کنید، مرور کنید و با جستجو و دسته‌بندی پیدا کنید.',
    },
    {
      slug: 'mhk.zamaanak',
      name: 'زمانک',
      icon: '/icons/app/14.png',
      desc: 'ثبت ساعت کاری، وظایف و پروژه‌ها با گزارش‌گیری؛ کاملاً محلی و بدون حساب کاربری',
      pitch:
        'ساعت کاری، وظایف، مشتریان و پروژه‌ها را ثبت کنید و گزارش‌ها را کاملاً محلی و بدون حساب کاربری ببینید.',
    },
    {
      slug: 'mhk.hengam',
      name: 'هنگام',
      icon: '/icons/app/15.png',
      desc: 'برنامه‌ریزی شیفت، مدیریت تیم‌ها و درخواست جابه‌جایی با تقویم شمسی',
      pitch:
        'شیفت‌ها و اعضای تیم را مدیریت کنید، برنامه‌ی شیفت را منتشر کنید و جابه‌جایی‌ها را با تقویم شمسی هماهنگ کنید.',
    },
    {
      slug: 'mhk.f1',
      name: 'F1 ایران | داشبورد فرمول یک',
      icon: '/icons/app/16.png',
      desc: 'داشبورد فارسی فرمول یک با جدول امتیازات، تقویم مسابقات و جزئیات رانندگان و تیم‌ها',
      pitch:
        'جدول امتیازات رانندگان و تیم‌ها، تقویم فصل، مسابقه‌ی بعدی و تعداد بردها؛ همه در یک داشبورد فارسی فرمول یک.',
    },
    {
      slug: 'mhk.motogp',
      name: 'موتوجی پی',
      icon: '/icons/app/18.png',
      desc: 'تقویم مسابقات، جدول امتیازات و نتایج گرندپری موتورسواری MotoGP به فارسی',
      pitch:
        'تقویم کامل فصل، شمارش معکوس مسابقه‌ی بعدی و جدول امتیازات راکبان MotoGP به فارسی.',
    },
    {
      slug: 'mhk.shekaste',
      name: 'شکسته',
      icon: '/icons/app/17.png',
      desc: 'ساخت رایگان تصویر و ویدیوی شعر فارسی برای استوری، پست و شبکه‌های اجتماعی',
      pitch:
        'با فونت‌های فارسی، تم‌های سنتی و شعرهای گنجور، تصویر و ویدیوی شعر فارسی برای استوری و پست بسازید.',
    },
    {
      slug: 'mhk.buy',
      name: 'خرید‌یار',
      icon: '/icons/app/19.png',
      desc: 'مدیریت موجودی کالاهای خانه با لیست خرید خودکار؛ هیچ نیاز ضروری را فراموش نکنید',
      pitch:
        'موجودی خانه را ثبت کنید، کالاهای تمام‌شده را خودکار به لیست خرید بفرستید و خرید ضروری را فراموش نکنید.',
    },
    {
      slug: 'mhk.service',
      name: 'سرویس‌یار',
      icon: '/icons/app/20.png',
      desc: 'تاریخچه و یادآوری سرویس دوره‌ای خودرو، موتور، دوچرخه و لوازم خانه با تقویم شمسی',
      pitch:
        'تاریخچه و یادآوری سرویس دوره‌ای خودرو، موتور، دوچرخه و لوازم خانه را با تقویم شمسی مدیریت کنید.',
    },
    {
      slug: 'mhk.period',
      name: 'ماهک',
      icon: '/icons/app/03.png',
      desc: 'ردیاب هوشمند، خصوصی و آفلاین چرخه‌ی قاعدگی با تقویم شمسی',
      pitch:
        'چرخه‌ی قاعدگی را خصوصی و آفلاین ثبت کنید؛ داشبورد، نمودار، چهار فاز چرخه و تقویم شمسی رنگی.',
    },
    {
      slug: 'mhk.safar',
      name: 'سفربان',
      icon: '/icons/app/21.png',
      desc: 'ثبت لوکیشن‌های سفر استان به استان و برنامه‌ریزی کامل سفر با تقویم شمسی',
      pitch:
        'لوکیشن‌های سفر در ۳۱ استان ایران را ثبت کنید و برنامه‌ی سفر را با تقویم شمسی بچینید.',
    },
    {
      slug: 'mhk.school',
      name: 'برنامه ساز هوشمند مدارس',
      icon: '/icons/app/22.png',
      desc: 'تولید و ویرایش آفلاین برنامه‌ی هفتگی مدارس با موتور چیدمان هوشمند',
      pitch:
        'برنامه‌ی هفتگی مدارس را آفلاین و با موتور چیدمان هوشمند بسازید و ویرایش کنید؛ بدون تداخل و با توزیع عادلانه‌ی ساعات.',
    },
    {
      slug: 'mhk.nerkh',
      name: 'نرخ',
      icon: '/icons/app/23.png',
      desc: 'قیمت لحظه‌ای دلار، یورو، طلا، سکه و رمزارز با نمودار و حالت آفلاین',
      pitch:
        'قیمت لحظه‌ای دلار، یورو، طلا، سکه و رمزارزها را با نمودار ببینید و هنگام قطع اینترنت، آخرین قیمت معتبر را در دست داشته باشید.',
    },
    {
      slug: 'mhk.health',
      name: 'سلامت',
      icon: '/icons/app/24.png',
      desc: 'پیگیری روزانه‌ی تغذیه، فعالیت بدنی، چکاپ، دارو و عادت‌ها، ساده و خصوصی',
      pitch:
        'تغذیه، فعالیت بدنی، چکاپ، دارو و عادت‌های روزانه را ساده و خصوصی پیگیری کنید.',
    },
    {
      slug: 'mhk.weather',
      name: 'هواشناسی ایران',
      icon: '/icons/app/25.png',
      desc: 'وضعیت لحظه‌ای، پیش‌بینی و کیفیت هوای ۳۱ استان ایران با داده‌ی GFS',
      pitch:
        'وضعیت لحظه‌ای، پیش‌بینی و کیفیت هوای ۳۱ استان ایران را با داده‌های به‌روز و شهرهای مورد علاقه‌تان ببینید.',
    },
    {
      slug: 'mhk.english',
      name: 'زبان انگلیسی',
      icon: '/icons/app/26.png',
      desc: 'یادگیری ۴۰۰۰ واژه‌ی ضروری انگلیسی با فلش‌کارت، تمرین، صدا، تصویر و حالت آفلاین',
      pitch:
        '۴۰۰۰ واژه‌ی ضروری انگلیسی را با فلش‌کارت، تصویر، صدا، تمرین املا و تکرار فاصله‌دار یاد بگیرید؛ حتی آفلاین.',
    },
    {
      slug: 'mhk.memory',
      name: 'خاطره‌نامه',
      icon: '/icons/app/27.png',
      desc: 'دفترچه‌ی خاطرات شخصی، محرمانه و آفلاین با تقویم شمسی و ذخیره‌ی محلی',
      pitch:
        'خاطرات، عکس‌ها و صداها را امن و محرمانه روی دستگاه خودتان نگه دارید؛ آفلاین، بدون بک‌اند و با تقویم شمسی.',
    },
    {
      slug: 'mhk.ai.tools',
      name: 'هوش‌مصنوعی',
      icon: '/icons/app/28.png',
      desc: 'ابزارهای هوش مصنوعی در مرورگر؛ TTS فارسی با کلون صدا و جداسازی صدای خواننده',
      pitch:
        'متن را به گفتار فارسی تبدیل کنید، صدا را کلون کنید و صدای خواننده را از موسیقی جدا کنید؛ همه در مرورگر.',
    },
    {
      slug: 'mhk.ghazal',
      name: 'غزل',
      icon: '/icons/app/29.png',
      desc: 'کتابخانه‌ی آفلاین شعر فارسی با آموزش ادبیات، فال حافظ و حفظ شعر با تکرار فاصله‌دار',
      pitch:
        'شعرهای فارسی را آفلاین بخوانید، با تکرار فاصله‌دار حفظ کنید، ادبیات و آرایه‌ها را یاد بگیرید و فال حافظ بگیرید.',
    },
    {
      slug: 'mhk.movie',
      name: 'سینما',
      icon: '/icons/app/30.png',
      desc: 'تقویم شمسی اکران، پخش دیجیتال و استریم آنلاین فیلم‌ها و سریال‌ها',
      pitch:
        'اکران، پخش دیجیتال و استریم فیلم‌ها و سریال‌ها را با تقویم شمسی دنبال کنید و کاتالوگ را آفلاین جستجو کنید.',
    },
    {
      slug: 'mhk.habit',
      name: 'کاوش',
      icon: '/icons/app/31.png',
      desc: 'ردیاب عادت و مدیریت اهداف سلسله‌مراتبی با تقویم شمسی، آفلاین و خصوصی',
      pitch:
        'اهداف سالانه، فصلی و ماهانه را تعریف کنید، عادت‌ها را با تقویم شمسی پیگیری کنید و پیشرفت را خصوصی و آفلاین ببینید.',
    },
    {
      slug: 'crm.zamaanak',
      name: 'پیوند',
      icon: '/icons/app/32.png',
      desc: 'مدیریت روابط شخصی، گراف ارتباطات و سابقه‌ی مراجعات مشتریان؛ آفلاین و رمزنگاری‌شده',
      pitch:
        'روابط شخصی، گراف ارتباطات و سابقه‌ی مراجعات مشتریان را آفلاین، رمزنگاری‌شده و با قفل بیومتریک مدیریت کنید.',
    },
  ];

  var showTimer = 0;
  var pathTimer = 0;
  var closeRaf = 0;
  var closeReady = false;
  var activeHost = null;

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Storage may be blocked in private mode.
    }
  }

  function readCookie(name) {
    try {
      var prefix = name + '=';
      var parts = document.cookie ? document.cookie.split('; ') : [];
      for (var i = 0; i < parts.length; i += 1) {
        if (parts[i].indexOf(prefix) === 0) {
          return decodeURIComponent(parts[i].slice(prefix.length));
        }
      }
    } catch (error) {
      // Ignore cookie read errors.
    }
    return null;
  }

  function getDismissCookieDomain() {
    var host = window.location.hostname.toLowerCase();
    if (/(^|\.)mhkarami97\.ir$/.test(host)) return 'mhkarami97.ir';
    return null;
  }

  function getDismissedUntil() {
    var localUntil = Number(safeGet(STORAGE_KEY) || 0);
    var cookieUntil = Number(readCookie(COOKIE_NAME) || 0);
    return Math.max(localUntil || 0, cookieUntil || 0);
  }

  function isDismissed() {
    return getDismissedUntil() > Date.now();
  }

  function storeDismissal(until) {
    safeSet(STORAGE_KEY, String(until));
    try {
      var cookie =
        COOKIE_NAME +
        '=' +
        encodeURIComponent(String(until)) +
        '; Path=/; Max-Age=' +
        Math.ceil(DISMISS_MS / 1000) +
        '; SameSite=Lax';
      var domain = getDismissCookieDomain();
      if (domain) cookie += '; Domain=.' + domain;
      if (window.location.protocol === 'https:') cookie += '; Secure';
      document.cookie = cookie;
    } catch (error) {
      // Cookie storage is optional; localStorage still covers this site.
    }
  }

  function isAppsPage() {
    var path = (window.location.pathname || '/')
      .toLowerCase()
      .replace(/\/+$/, '');
    if (!path) path = '/';
    if (path.indexOf('/en/') === 0) path = path.slice(3);
    return path === '/apps' || path === '/apps.html';
  }

  function isMobileViewport() {
    try {
      return window.matchMedia(MOBILE_QUERY).matches;
    } catch (error) {
      return false;
    }
  }

  function random() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        return buffer[0] / 4294967296;
      }
    } catch (error) {
      // Fall back to Math.random below.
    }
    return Math.random();
  }

  function chooseApp() {
    var lastSlug = safeGet(LAST_APP_KEY);
    var pool = APPS;
    if (lastSlug && APPS.length > 1) {
      pool = APPS.filter(function (app) {
        return app.slug !== lastSlug;
      });
    }
    var app = pool[Math.floor(random() * pool.length)] || APPS[0];
    safeSet(LAST_APP_KEY, app.slug);
    return app;
  }

  function chooseText(app) {
    var texts = [app.desc, app.pitch];
    return texts[Math.floor(random() * texts.length)] || app.pitch;
  }

  function now() {
    return window.performance && typeof window.performance.now === 'function'
      ? window.performance.now()
      : Date.now();
  }

  function requestFrame(callback) {
    if (window.requestAnimationFrame)
      return window.requestAnimationFrame(callback);
    return window.setTimeout(callback, 16);
  }

  function cancelFrame(id) {
    if (window.cancelAnimationFrame) window.cancelAnimationFrame(id);
    else window.clearTimeout(id);
  }

  function removeBanner() {
    if (showTimer) {
      window.clearTimeout(showTimer);
      showTimer = 0;
    }
    if (pathTimer) {
      window.clearInterval(pathTimer);
      pathTimer = 0;
    }
    if (closeRaf) {
      cancelFrame(closeRaf);
      closeRaf = 0;
    }
    closeReady = false;
    if (activeHost && activeHost.parentNode) {
      activeHost.parentNode.removeChild(activeHost);
    }
    activeHost = null;
    window.__mhkaramiAppBannerActive = false;
  }

  function mountBanner() {
    var app = chooseApp();
    var text = chooseText(app);
    var targetUrl = APPS_PAGE_URL + '?app=' + encodeURIComponent(app.slug);
    var sameOriginPrefix = /^\/en(?:\/|$)/i.test(window.location.pathname || '')
      ? '/en/apps'
      : '/apps';
    var href =
      window.location.origin === assetOrigin
        ? sameOriginPrefix + '?app=' + encodeURIComponent(app.slug)
        : targetUrl;

    var host = document.createElement('div');
    host.id = 'mhkarami-app-banner-host';
    host.setAttribute('data-app', app.slug);
    host.setAttribute('aria-live', 'off');

    [
      ['position', 'fixed'],
      ['top', '0'],
      ['left', '0'],
      ['right', '0'],
      ['width', '100%'],
      ['margin', '0'],
      ['padding', '0'],
      ['border', '0'],
      ['z-index', '2147483646'],
      ['pointer-events', 'none'],
      ['display', 'block'],
      ['box-sizing', 'border-box'],
    ].forEach(function (entry) {
      host.style.setProperty(entry[0], entry[1], 'important');
    });

    if (!host.attachShadow) return;
    var shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML =
      '<style>' +
      ':host{all:initial;color-scheme:light}' +
      '.mhk-wrap{box-sizing:border-box;width:100%;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 0;display:flex;justify-content:center;pointer-events:none;direction:rtl;font-family:Vazirmatn,Tahoma,"Segoe UI",Arial,sans-serif;-webkit-text-size-adjust:100%}' +
      '.mhk-card{pointer-events:auto;position:relative;width:100%;max-width:448px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:10px 10px 10px 8px;border-radius:22px;border:1px solid rgba(111,72,255,.26);background:linear-gradient(135deg,rgba(255,255,255,.98) 0%,rgba(247,244,255,.98) 100%);box-shadow:0 20px 46px rgba(31,22,74,.3),0 8px 20px rgba(31,22,74,.16),0 2px 6px rgba(31,22,74,.1);color:#201a3f;opacity:0;transform:translateY(-18px) scale(.98);transition:opacity .24s ease,transform .32s cubic-bezier(.2,.8,.2,1);overflow:hidden;text-align:right}' +
      '.mhk-card::before{content:"";position:absolute;top:0;right:0;left:0;height:3px;background:linear-gradient(90deg,#6F48FF,#A17BFF,#FF7EB6)}' +
      '.mhk-card.is-visible{opacity:1;transform:translateY(0) scale(1)}' +
      '.mhk-link{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;outline:none;border-radius:16px;-webkit-tap-highlight-color:transparent}' +
      '.mhk-link:focus-visible{outline:2px solid #6F48FF;outline-offset:3px}' +
      '.mhk-icon-wrap{position:relative;width:54px;height:54px;flex:0 0 54px;border-radius:16px;overflow:hidden;background:#eeeaff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(76,46,180,.2),0 0 0 1px rgba(111,72,255,.12)}' +
      '.mhk-icon-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:#fff;background:linear-gradient(135deg,#6F48FF,#A27AFF)}' +
      '.mhk-icon{position:relative;z-index:1;width:100%;height:100%;display:block;object-fit:cover}' +
      '.mhk-copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:right}' +
      '.mhk-kicker{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;font-weight:700;line-height:1.4;color:#6F48FF}' +
      '.mhk-dot{width:5px;height:5px;flex:0 0 5px;border-radius:50%;background:#FF5C9D;box-shadow:0 0 0 3px rgba(255,92,157,.14)}' +
      '.mhk-heading{display:flex;align-items:center;gap:6px;min-width:0}' +
      '.mhk-name{min-width:0;font-size:14px;font-weight:800;line-height:1.55;color:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.mhk-desc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11px;line-height:1.75;font-weight:400;color:#625b7d}' +
      '.mhk-close{position:relative;flex:0 0 36px;width:36px;height:36px;border:0;margin:0;padding:0;border-radius:50%;background:rgba(111,72,255,.08);color:#6F48FF;display:inline-flex;align-items:center;justify-content:center;cursor:default;-webkit-tap-highlight-color:transparent;opacity:.72;transition:background-color .2s ease,opacity .2s ease,transform .15s ease}' +
      '.mhk-close:not(:disabled){cursor:pointer;opacity:1}' +
      '.mhk-close:not(:disabled):hover{background:rgba(111,72,255,.16)}' +
      '.mhk-close:not(:disabled):active{transform:scale(.92)}' +
      '.mhk-close:focus-visible{outline:2px solid #6F48FF;outline-offset:2px}' +
      '.mhk-ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none}' +
      '.mhk-ring-track{fill:none;stroke:rgba(111,72,255,.16);stroke-width:2.4}' +
      '.mhk-ring-progress{fill:none;stroke:#6F48FF;stroke-width:2.4;stroke-linecap:round}' +
      '.mhk-x{width:13px;height:13px;display:block;pointer-events:none}' +
      '@media (prefers-reduced-motion:reduce){.mhk-card{transition:none;transform:none}.mhk-close{transition:none}}' +
      '</style>' +
      '<div class="mhk-wrap">' +
      '<aside class="mhk-card" role="region" aria-label="معرفی اپلیکیشن">' +
      '<a class="mhk-link" href="#">' +
      '<span class="mhk-icon-wrap">' +
      '<span class="mhk-icon-fallback" aria-hidden="true"></span>' +
      '<img class="mhk-icon" alt="" width="54" height="54" decoding="async">' +
      '</span>' +
      '<span class="mhk-copy">' +
      '<span class="mhk-kicker"><span class="mhk-dot" aria-hidden="true"></span>معرفی اپلیکیشن</span>' +
      '<span class="mhk-heading"><strong class="mhk-name"></strong>' +
      '</span>' +
      '<span class="mhk-desc"></span>' +
      '</span>' +
      '</a>' +
      '<button class="mhk-close" type="button" disabled aria-label="بستن بنر پس از پایان تایمر" title="بستن">' +
      '<svg class="mhk-ring" viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle class="mhk-ring-track" cx="18" cy="18" r="16"></circle>' +
      '<circle class="mhk-ring-progress" cx="18" cy="18" r="16"></circle>' +
      '</svg>' +
      '<svg class="mhk-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>' +
      '</button>' +
      '</aside>' +
      '</div>';

    var wrap = shadow.querySelector('.mhk-wrap');
    var card = shadow.querySelector('.mhk-card');
    var link = shadow.querySelector('.mhk-link');
    var fallback = shadow.querySelector('.mhk-icon-fallback');
    var image = shadow.querySelector('.mhk-icon');
    var nameEl = shadow.querySelector('.mhk-name');
    var descEl = shadow.querySelector('.mhk-desc');
    var closeButton = shadow.querySelector('.mhk-close');
    var progressRing = shadow.querySelector('.mhk-ring-progress');

    fallback.textContent = app.name.trim().charAt(0) || 'ا';
    nameEl.textContent = app.name;
    descEl.textContent = text;
    image.src = assetOrigin + app.icon;
    image.addEventListener('error', function () {
      image.style.display = 'none';
    });
    link.href = href;
    link.setAttribute('aria-label', app.name + '؛ مشاهده در صفحه اپلیکیشن‌ها');

    if (wrap) wrap.style.pointerEvents = 'none';

    progressRing.style.strokeDasharray =
      RING_CIRCUMFERENCE + ' ' + RING_CIRCUMFERENCE;
    progressRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE);

    closeButton.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (!closeReady || !activeHost) return;
      storeDismissal(Date.now() + DISMISS_MS);
      removeBanner();
    });

    link.addEventListener('click', function (event) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      window.setTimeout(function () {
        removeBanner();
      }, 0);
    });

    activeHost = host;
    window.__mhkaramiAppBannerActive = true;
    (document.body || document.documentElement).appendChild(host);

    requestFrame(function () {
      if (card) card.classList.add('is-visible');
    });

    // The close control stays locked while the ring fills; it unlocks at 100%.
    var countdownStarted = now();
    function tickCountdown() {
      if (!activeHost) return;
      var elapsed = Math.max(0, now() - countdownStarted);
      var progress = Math.min(1, elapsed / CLOSE_COOLDOWN_MS);
      progressRing.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE * (1 - progress),
      );
      if (progress < 1) {
        closeRaf = requestFrame(tickCountdown);
      } else {
        closeRaf = 0;
        closeReady = true;
        closeButton.disabled = false;
        closeButton.setAttribute('aria-label', 'بستن بنر معرفی اپلیکیشن');
      }
    }
    closeRaf = requestFrame(tickCountdown);

    pathTimer = window.setInterval(function () {
      if (isAppsPage()) removeBanner();
    }, 700);
  }

  function scheduleShow() {
    if (isDismissed() || isAppsPage() || !isMobileViewport()) return;
    showTimer = window.setTimeout(function () {
      showTimer = 0;
      if (isDismissed() || isAppsPage() || !isMobileViewport()) return;
      if (activeHost) return;
      mountBanner();
    }, SHOW_DELAY_MS);
  }

  if (document.readyState === 'complete') {
    scheduleShow();
  } else {
    window.addEventListener('load', scheduleShow, { once: true });
  }
})();

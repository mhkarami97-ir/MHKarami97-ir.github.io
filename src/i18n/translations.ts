export type TranslationKey = string;

type Dictionary = Record<string, string>;

const fa: Dictionary = {
  // Common
  'common.home': 'خانه',
  'common.back': 'بازگشت',
  'common.backHome': 'بازگشت',
  'common.contact': 'تماس با ما',
  'common.resume': 'مشاهده رزومه',
  'common.donate': 'حمایت مالی',
  'common.downloadResume': 'دانلود رزومه',
  'common.language': 'زبان',
  'common.persian': 'فارسی',
  'common.english': 'English',
  'common.switchLanguage': 'تغییر زبان',
  'common.theme': 'پوسته',
  'common.changeTheme': 'تغییر پوسته',
  'common.darkMode': 'حالت تیره',
  'common.lightMode': 'حالت روشن',
  'common.default': 'پیش‌فرض',
  'common.seeAll': 'مشاهده همه',
  'common.author': 'نویسنده',
  'common.allRightsReserved': 'تمامی حقوق محفوظ است.',
  'common.close': 'بستن',

  // Home
  'home.bio': 'برنامه‌نویس ارشد نرم‌افزار · توسعه‌دهنده فول‌استک .NET',

  // Cards / home
  'card.skills': 'مهارت‌ها',
  'card.experience': 'تجربه کاری',
  'card.education': 'تحصیلات',
  'card.certification': 'گواهینامه‌ها',
  'card.sites': 'سایت‌ها',
  'card.tools': 'ابزارها',
  'card.publications': 'انتشارات',
  'card.articles': 'مقالات من',
  'card.noRecentPost': 'مقاله‌ی جدیدی نیست',
  'card.githubProjects': 'پروژه‌های گیت‌هاب',
  'card.externalProjects': 'پروژه‌ها',
  'card.apps': 'اپلیکیشن‌ها',
  'card.games': 'بازی‌ها',
  'card.nuget': 'NuGet',
  'card.browserExtensions': 'افزونه‌های مرورگر',
  'card.npm': 'NPM',
  'card.jetbrains': 'JetBrains',
  'card.software': 'نرم‌افزارها',
  'card.telegramBots': 'ربات‌های تلگرام',
  'card.telegramChannels': 'کانال‌های تلگرام',
  'card.products': 'محصولات',

  // Product detail
  'product.notFoundTitle': 'محصول یا صفحه مورد نظر پیدا نشد',
  'product.notFoundDesc':
    'متأسفانه صفحه‌ای برای شناسه «{slug}» یافت نشد. ممکن است آدرس اشتباه باشد یا محصول تغییر یافته باشد.',
  'product.webApp': 'وب‌اپلیکیشن',
  'product.screenshots': 'تصاویر برنامه',
  'product.banners': 'بنرهای اشتراک‌گذاری',
  'product.bannersDesc':
    'بنرهای آماده در اندازه‌های مختلف برای استوری، پست و شبکه‌های اجتماعی',
  'product.bannerSquare': 'مربع',
  'product.bannerHorizontal': 'افقی',
  'product.bannerStory': 'استوری',
  'product.bannerAlt': '{name} - بنر {size} ({theme})',
  'product.bannerDark': 'تیره',
  'product.bannerLight': 'روشن',
  'product.bannerDownload': 'دانلود بنر',
  'product.bannerOpen': 'مشاهده بنر در اندازه کامل',
  'product.zoom': 'بزرگ‌نمایی',
  'product.prevImage': 'تصویر قبلی',
  'product.nextImage': 'تصویر بعدی',
  'product.viewImage': 'مشاهده تصویر {index}',
  'product.thumbnail': 'تصویر بندانگشتی {index}',
  'product.loadingPreview': 'در حال بارگذاری تصویر پیش‌نمایش...',
  'product.viewActualSize': 'مشاهده در اندازه واقعی',
  'product.clickToView': 'برای مشاهده در اندازه واقعی کلیک کنید',
  'product.features': 'ویژگی‌ها و قابلیت‌های کلیدی',
  'product.about': 'درباره {name}',
  'product.otherProjects': 'سایر پروژه‌ها',
  'product.viewAll': 'مشاهده همه موارد',
  'product.reportIssue': 'گزارش مشکل یا پیشنهاد قابلیت جدید برای این محصول',
  'product.reportIssueQuery': 'گزارش مشکل یا پیشنهاد درباره {name}',
  'product.privacyPolicy': 'سیاست حفظ حریم خصوصی',
  'product.designedBy': 'طراحی و توسعه توسط',
  'product.imageAlt': '{name} - تصویر {index}',
  'product.fullscreenAlt': '{name} - تمام‌صفحه {index}',
  'product.closeEsc': 'بستن (Esc)',
  'product.categoryApp': 'اپلیکیشن',
  'product.categoryWebsite': 'وب‌سایت',
  'product.getAndroidSub': 'دریافت نسخه اندروید',
  'product.getAndroid': 'دانلود از کافه بازار',
  'product.webSub': 'دریافت نسخه آیفون و وب',
  'product.web': 'نسخه تحت وب',
  'product.getJetbrains': 'دریافت از JetBrains Marketplace',
  'product.getJetbrainsSub': 'افزونه رسمی محیط توسعه Rider و IntelliJ',
  'product.downloadWindows': 'دانلود مستقیم برای ویندوز',
  'product.downloadWindowsSub': 'نسخه رسمی ویندوز (GitHub Releases)',
  'product.viewNuget': 'مشاهده در مخزن NuGet Gallery',
  'product.viewNugetSub': 'نصب با دستور dotnet add package',
  'product.viewNpm': 'مشاهده در مخزن npm Registry',
  'product.viewNpmSub': 'نصب با دستور npm i',
  'product.installEdge': 'دریافت از Microsoft Edge Add-ons',
  'product.installEdgeSub': 'افزونه مرورگر برای Edge',
  'product.installChrome': 'دریافت از Chrome Web Store',
  'product.installChromeSub': 'افزونه مرورگر برای Chrome',
  'product.chromeComingSoon': 'به‌زودی',
  'product.openBot': 'ورود به ربات در تلگرام',
  'product.openBotSub': 'اجرا و استفاده رایگان در تلگرام',
  'product.openWebsite': 'ورود به وب‌سایت رسمی',
  'product.openWebsiteSub': 'مشاهده آنلاین در مرورگر',
  'product.viewProduct': 'مشاهده و استفاده از محصول',
  'product.viewProductSub': 'لینک مستقیم به صفحه محصول',

  // Apps page
  'apps.title': 'اپلیکیشن‌ها و ابزارها | محمد حسین کرمی',
  'apps.metaDescription':
    'فهرست کامل اپلیکیشن‌های محمد حسین کرمی با امکان جستجو و فیلتر بر اساس دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک دریافت روی هر اپ کلیک کنید.',
  'apps.badge': 'کتابخانه اپلیکیشن‌ها',
  'apps.breadcrumb': 'اپلیکیشن‌ها',
  'apps.heroTitle': 'اپلیکیشن‌ها',
  'apps.heroDescription':
    'اپلیکیشن‌ها را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر اپ کلیک کنید تا جزئیات، تصاویر و لینک دریافت آن را ببینید.',
  'apps.statsApps': 'اپلیکیشن',
  'apps.statsCategories': 'دسته‌بندی',
  'apps.searchLabel': 'جستجو در اپلیکیشن‌ها',
  'apps.searchPlaceholder': 'نام اپ، قابلیت یا موضوع را جستجو کنید...',
  'apps.clearSearch': 'پاک کردن عبارت جستجو',
  'apps.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'apps.all': 'همه',
  'apps.resultsCount': '{count} اپلیکیشن',
  'apps.clearFilters': 'پاک کردن فیلترها',
  'apps.emptyTitle': 'اپلیکیشنی پیدا نشد',
  'apps.emptyDescription': 'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'apps.viewApp': 'مشاهده جزئیات',
  'apps.quickDownload': 'دانلود سریع',
  'apps.featured': 'پیشنهاد ویژه برای شما',
  'apps.footerNote':
    'برای دیدن تصاویر، امکانات و لینک دریافت، روی هر اپلیکیشن کلیک کنید.',

  // Websites page
  'websites.title': 'وب‌سایت‌ها و پروژه‌های وب | محمد حسین کرمی',
  'websites.metaDescription':
    'فهرست وب‌سایت‌ها و پروژه‌های وب محمد حسین کرمی مانند وبلاگ، کتابخانه، سفرنامه و آی ترفند با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات روی هر سایت کلیک کنید.',
  'websites.badge': 'کتابخانه وب‌سایت‌ها',
  'websites.breadcrumb': 'وب‌سایت‌ها',
  'websites.heroTitle': 'وب‌سایت‌ها',
  'websites.heroDescription':
    'وب‌سایت‌ها را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر سایت کلیک کنید تا جزئیات، تصاویر و لینک مشاهده آن را ببینید.',
  'websites.statsWebsites': 'وب‌سایت',
  'websites.statsCategories': 'دسته‌بندی',
  'websites.searchLabel': 'جستجو در وب‌سایت‌ها',
  'websites.searchPlaceholder': 'نام سایت، موضوع یا قابلیت را جستجو کنید...',
  'websites.clearSearch': 'پاک کردن عبارت جستجو',
  'websites.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'websites.all': 'همه',
  'websites.resultsCount': '{count} وب‌سایت',
  'websites.clearFilters': 'پاک کردن فیلترها',
  'websites.emptyTitle': 'وب‌سایتی پیدا نشد',
  'websites.emptyDescription': 'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'websites.viewItem': 'مشاهده جزئیات',
  'websites.footerNote':
    'برای دیدن تصاویر، امکانات و لینک مشاهده، روی هر وب‌سایت کلیک کنید.',

  // Browser extensions page
  'extensions.title': 'افزونه‌های مرورگر | محمد حسین کرمی',
  'extensions.metaDescription':
    'فهرست افزونه‌های مرورگر محمد حسین کرمی برای Chrome و Edge با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر افزونه کلیک کنید.',
  'extensions.badge': 'کتابخانه افزونه‌های مرورگر',
  'extensions.breadcrumb': 'افزونه‌های مرورگر',
  'extensions.heroTitle': 'افزونه‌های مرورگر',
  'extensions.heroDescription':
    'افزونه‌های مرورگر را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر افزونه کلیک کنید تا جزئیات، تصاویر و لینک نصب آن را ببینید.',
  'extensions.statsItems': 'افزونه',
  'extensions.statsCategories': 'دسته‌بندی',
  'extensions.searchLabel': 'جستجو در افزونه‌های مرورگر',
  'extensions.searchPlaceholder':
    'نام افزونه، قابلیت یا مرورگر را جستجو کنید...',
  'extensions.clearSearch': 'پاک کردن عبارت جستجو',
  'extensions.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'extensions.all': 'همه',
  'extensions.resultsCount': '{count} افزونه',
  'extensions.clearFilters': 'پاک کردن فیلترها',
  'extensions.emptyTitle': 'افزونه‌ای پیدا نشد',
  'extensions.emptyDescription':
    'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'extensions.viewItem': 'مشاهده جزئیات',
  'extensions.quickDownload': 'نصب سریع',
  'extensions.featured': 'پیشنهاد ویژه برای شما',
  'extensions.footerNote':
    'برای دیدن تصاویر، امکانات و لینک نصب، روی هر افزونه‌ی مرورگر کلیک کنید.',

  // Software page
  'software.title': 'نرم‌افزارها | محمد حسین کرمی',
  'software.metaDescription':
    'فهرست نرم‌افزارهای ویندوزی محمد حسین کرمی با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک دریافت روی هر نرم‌افزار کلیک کنید.',
  'software.badge': 'کتابخانه نرم‌افزارها',
  'software.breadcrumb': 'نرم‌افزارها',
  'software.heroTitle': 'نرم‌افزارها',
  'software.heroDescription':
    'نرم‌افزارها را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر نرم‌افزار کلیک کنید تا جزئیات، تصاویر و لینک دریافت آن را ببینید.',
  'software.statsItems': 'نرم‌افزار',
  'software.statsCategories': 'دسته‌بندی',
  'software.searchLabel': 'جستجو در نرم‌افزارها',
  'software.searchPlaceholder':
    'نام نرم‌افزار، قابلیت یا موضوع را جستجو کنید...',
  'software.clearSearch': 'پاک کردن عبارت جستجو',
  'software.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'software.all': 'همه',
  'software.resultsCount': '{count} نرم‌افزار',
  'software.clearFilters': 'پاک کردن فیلترها',
  'software.emptyTitle': 'نرم‌افزاری پیدا نشد',
  'software.emptyDescription': 'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'software.viewItem': 'مشاهده جزئیات',
  'software.quickDownload': 'دانلود سریع',
  'software.featured': 'پیشنهاد ویژه برای شما',
  'software.footerNote':
    'برای دیدن تصاویر، امکانات و لینک دریافت، روی هر نرم‌افزار کلیک کنید.',

  // JetBrains extensions page
  'jetbrains.title': 'افزونه‌های Rider و JetBrains | محمد حسین کرمی',
  'jetbrains.metaDescription':
    'فهرست افزونه‌های JetBrains و Rider محمد حسین کرمی با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر افزونه کلیک کنید.',
  'jetbrains.badge': 'کتابخانه افزونه‌های JetBrains',
  'jetbrains.breadcrumb': 'افزونه‌های Rider',
  'jetbrains.heroTitle': 'افزونه‌های Rider و JetBrains',
  'jetbrains.heroDescription':
    'افزونه‌های Rider و JetBrains را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر افزونه کلیک کنید تا جزئیات، تصاویر و لینک نصب آن را ببینید.',
  'jetbrains.statsItems': 'افزونه',
  'jetbrains.statsCategories': 'دسته‌بندی',
  'jetbrains.searchLabel': 'جستجو در افزونه‌های JetBrains',
  'jetbrains.searchPlaceholder': 'نام افزونه، IDE یا قابلیت را جستجو کنید...',
  'jetbrains.clearSearch': 'پاک کردن عبارت جستجو',
  'jetbrains.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'jetbrains.all': 'همه',
  'jetbrains.resultsCount': '{count} افزونه',
  'jetbrains.clearFilters': 'پاک کردن فیلترها',
  'jetbrains.emptyTitle': 'افزونه‌ای پیدا نشد',
  'jetbrains.emptyDescription':
    'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'jetbrains.viewItem': 'مشاهده جزئیات',
  'jetbrains.quickDownload': 'نصب سریع',
  'jetbrains.featured': 'پیشنهاد ویژه برای شما',
  'jetbrains.footerNote':
    'برای دیدن تصاویر، امکانات و لینک نصب، روی هر افزونه‌ی JetBrains کلیک کنید.',

  // NuGet packages page
  'nuget.title': 'پکیج‌های NuGet | محمد حسین کرمی',
  'nuget.metaDescription':
    'فهرست پکیج‌های NuGet محمد حسین کرمی برای .NET و C# با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر پکیج کلیک کنید.',
  'nuget.badge': 'کتابخانه پکیج‌های NuGet',
  'nuget.breadcrumb': 'پکیج‌های NuGet',
  'nuget.heroTitle': 'پکیج‌های NuGet',
  'nuget.heroDescription':
    'پکیج‌های NuGet را بر اساس دسته‌بندی مرور کنید یا با جستجو سریع پیدا کنید. روی هر پکیج کلیک کنید تا جزئیات، تصاویر و لینک نصب آن را ببینید.',
  'nuget.statsItems': 'پکیج',
  'nuget.statsCategories': 'دسته‌بندی',
  'nuget.searchLabel': 'جستجو در پکیج‌های NuGet',
  'nuget.searchPlaceholder': 'نام پکیج، قابلیت یا موضوع را جستجو کنید...',
  'nuget.clearSearch': 'پاک کردن عبارت جستجو',
  'nuget.filterAria': 'فیلتر بر اساس دسته‌بندی',
  'nuget.all': 'همه',
  'nuget.resultsCount': '{count} پکیج',
  'nuget.clearFilters': 'پاک کردن فیلترها',
  'nuget.emptyTitle': 'پکیجی پیدا نشد',
  'nuget.emptyDescription': 'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.',
  'nuget.viewItem': 'مشاهده جزئیات',
  'nuget.quickDownload': 'دریافت از NuGet',
  'nuget.featured': 'پیشنهاد ویژه برای شما',
  'nuget.footerNote':
    'برای دیدن تصاویر، امکانات و لینک نصب، روی هر پکیج NuGet کلیک کنید.',

  // Contact page
  'contact.title': 'تماس با من و گزارش مشکل | محمد حسین کرمی',
  'contact.metaDescription':
    'فرم تماس، گزارش باگ، پیشنهاد ویژگی جدید و درخواست همکاری با محمد حسین کرمی.',
  'contact.ogDescription':
    'گزارش خطا، پیشنهاد قابلیت جدید یا ارسال درخواست همکاری به صورت مستقیم.',
  'contact.badge': 'ارسال مستقیم به ایمیل',
  'contact.heroTitle': 'تماس با من و ثبت بازخورد',
  'contact.heroDescription':
    'اگر مشکلی در یکی از پروژه‌ها دیده‌اید، ایده‌ای برای قابلیت جدید دارید، یا قصد همکاری دارید، جزئیات را اینجا بفرستید تا از طریق ایمیل، تلگرام، اینستاگرام یا واتساپ به شما پاسخ دهم.',
  'contact.breadcrumb': 'تماس و پشتیبانی',
  'contact.categoryLabel': 'دسته‌بندی موضوع',
  'contact.categoryAria': 'دسته‌بندی موضوع',
  'contact.appLabel': 'اپلیکیشن مرتبط',
  'contact.appPlaceholder': 'نام اپ را جستجو کنید یا خودتان تایپ کنید...',
  'contact.appHint':
    'اختیاری است؛ اگر اپ موردنظر در لیست نیست، نام آن را تایپ کنید.',
  'contact.appEmpty':
    'اپی با این نام پیدا نشد؛ می‌توانید همین نام را وارد کنید.',
  'contact.appClear': 'پاک کردن اپلیکیشن',
  'contact.cat.bug': 'گزارش مشکل / باگ',
  'contact.cat.bugShort': 'گزارش مشکل',
  'contact.cat.bugTitle': 'مثلاً: خطا در باز شدن صفحه یا دکمه دانلود',
  'contact.cat.bugHint':
    'لطفاً توضیح دهید دقیقاً چه کاری انجام دادید، چه خطایی دیدید و در چه دستگاه یا مرورگری بودید.',
  'contact.cat.feature': 'پیشنهاد ویژگی جدید',
  'contact.cat.featureShort': 'فیچر جدید',
  'contact.cat.featureTitle': 'مثلاً: افزودن قابلیت خروجی PDF یا حالت جدید',
  'contact.cat.featureHint':
    'ایده یا قابلیت جدیدی که مد نظرتان است و اینکه چه مشکلی را برایتان حل می‌کند توضیح دهید.',
  'contact.cat.collaboration': 'درخواست همکاری',
  'contact.cat.collaborationShort': 'همکاری',
  'contact.cat.collaborationTitle':
    'مثلاً: همکاری در توسعه پروژه وب یا اپلیکیشن',
  'contact.cat.collaborationHint':
    'درباره موضوع پروژه، نوع همکاری، زمان‌بندی یا لینک‌های مرتبط توضیح دهید.',
  'contact.cat.question': 'سوال و راهنمایی',
  'contact.cat.questionShort': 'سوال',
  'contact.cat.questionTitle':
    'مثلاً: سوال درباره نحوه استفاده از یکی از ابزارها',
  'contact.cat.questionHint':
    'سوال خود را با جزئیات بنویسید تا سریع‌تر و دقیق‌تر راهنمایی‌تان کنم.',
  'contact.cat.other': 'سایر موارد',
  'contact.cat.otherShort': 'سایر',
  'contact.cat.otherTitle': 'عنوان پیام خود را بنویسید...',
  'contact.cat.otherHint': 'هر پیام، نظر یا پیشنهادی دارید با جزئیات بنویسید.',
  'contact.titleLabel': 'عنوان',
  'contact.descriptionLabel': 'توضیحات کامل',
  'contact.chars': '{count} کاراکتر',
  'contact.imageLabel': 'تصویر یا اسکرین‌شات',
  'contact.optional': '(اختیاری)',
  'contact.uploadFile': 'انتخاب فایل عکس',
  'contact.imageLink': 'لینک تصویر',
  'contact.processing': 'در حال بهینه‌سازی و آماده‌سازی تصویر...',
  'contact.dropHint': 'برای انتخاب عکس ضربه بزنید یا تصویر را اینجا رها کنید',
  'contact.dropSub': 'عکس از آیتم مورد نظر',
  'contact.changeImage': 'تغییر عکس',
  'contact.remove': 'حذف',
  'contact.imagePreviewAlt': 'پیش‌نمایش تصویر پیوست',
  'contact.imageUrlHint':
    'اگر تصویر را در سرویس دیگری آپلود کرده‌اید، لینک مستقیم آن را اینجا وارد کنید.',
  'contact.emailLabel': 'ایمیل شما',
  'contact.emailHint':
    'ایمیل شما صرفاً برای ثبت درخواست و ارتباط بعدی استفاده می‌شود.',
  'contact.mobileLabel': 'شماره همراه شما',
  'contact.mobileHint':
    'اختیاری؛ اگر شماره همراه معتبر ایران را وارد کنید، در صورت نیاز با آن تماس گرفته می‌شود.',
  'contact.replyLabel': 'روش اعلام نتیجه به شما',
  'contact.replyAria': 'روش اعلام نتیجه',
  'contact.reply.email': 'ایمیل',
  'contact.reply.telegram': 'تلگرام',
  'contact.reply.instagram': 'اینستاگرام',
  'contact.reply.whatsapp': 'واتساپ',
  'contact.replyHint': 'می‌توانید یک یا چند روش را انتخاب کنید.',
  'contact.telegramLabel': 'شناسه تلگرام شما (Username)',
  'contact.telegramHintPrefix': 'شناسه تلگرام را با',
  'contact.telegramHintMiddle': 'یا لینک',
  'contact.telegramHintSuffix':
    'وارد کنید و مطمئن شوید پیام از اکانت‌های ناشناس در تنظیمات حریم خصوصی تلگرامتان بسته نباشد.',
  'contact.instagramLabel': 'شناسه اینستاگرام شما',
  'contact.instagramHint':
    'شناسه را با @ وارد کنید یا لینک پروفایل اینستاگرام را بچسبانید.',
  'contact.whatsappBlockTitle': 'واتساپ',
  'contact.whatsappPhoneLabel': 'شماره واتساپ',
  'contact.whatsappUsernameLabel': 'شناسه واتساپ / Username',
  'contact.whatsappUsernameKeyLabel': 'کلید شناسه / Username Key (اختیاری)',
  'contact.whatsappUsernameKeyHint':
    'اگر برای شناسه‌تان کلید فعال کرده‌اند، برای اولین پیام لازم است.',
  'contact.whatsappHint':
    'حداقل یکی از شماره یا شناسه را وارد کنید. شناسه را دقیقاً همان‌طور که در واتساپ ثبت شده بنویسید (حداکثر ۳۵ کاراکتر و شروع با حرف).',
  'contact.requiredNote': 'فیلدهای ستاره‌دار',
  'contact.requiredNoteSuffix': 'الزامی هستند.',
  'contact.submit': 'ارسال پیام',
  'contact.submitting': 'در حال ارسال...',
  'contact.directWays': 'راه‌های ارتباط مستقیم دیگر:',
  'contact.successTitle': 'پیام شما با موفقیت ارسال شد!',
  'contact.successDescription':
    'ممنون از وقتی که گذاشتید. پیام شما دریافت شد و نتیجه از طریق روش انتخابی به شما اعلام خواهد شد.',
  'contact.summaryCategory': 'دسته‌بندی:',
  'contact.summaryTitle': 'عنوان:',
  'contact.summaryReply': 'روش اعلام نتیجه:',
  'contact.summaryMobile': 'شماره همراه:',
  'contact.summaryImage': 'وضعیت تصویر:',
  'contact.summaryApp': 'اپلیکیشن:',
  'contact.sendAnother': 'ارسال پیام دیگر',
  'contact.backHome': 'بازگشت به خانه',
  'contact.imageNone': 'نداشت',
  'contact.imageLinkSent': 'لینک تصویر ارسال شد',
  'contact.imageUploadedFull': 'آپلود با کیفیت کامل (لینک)',
  'contact.imageAttached': 'تصویر پیوست شد ({size})',
  'contact.replyValue.email': 'ایمیل ({value})',
  'contact.replyValue.telegram': 'تلگرام ({value})',
  'contact.replyValue.instagram': 'اینستاگرام ({value})',
  'contact.replyValue.whatsapp': 'واتساپ ({value})',
  'contact.replyJoin': ' و ',
  'contact.errorSendPrefix': 'ارسال ناموفق بود:',
  'contact.errorSendGeneric':
    'متأسفانه در ارسال پیام خطایی رخ داد. لطفاً دوباره تلاش کنید.',
  'contact.errorRequestPrefix': 'خطا در ارسال:',
  'contact.errorNetwork':
    'خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.',
  'contact.errorImageRead': 'امکان خواندن تصویر انتخاب‌شده وجود ندارد.',
  'contact.errorBrowserImage': 'مرورگر از پردازش تصویر پشتیبانی نمی‌کند.',
  'contact.errorFileType':
    'لطفاً فقط تصویر استاندارد (PNG، JPG، WebP یا GIF) انتخاب کنید.',
  'contact.errorFileSize':
    'حجم فایل انتخاب‌شده ({size}) بیشتر از ۱۲ مگابایت است.',
  'contact.errorImageProcess':
    'خطا در پردازش تصویر. لطفاً تصویر دیگری انتخاب کنید.',
  'contact.validationTitle':
    'لطفاً یک عنوان کوتاه و واضح (حداقل ۳ کاراکتر) وارد کنید.',
  'contact.validationDescription':
    'لطفاً توضیحات را با جزئیات بیشتر (حداقل ۱۰ کاراکتر) بنویسید.',
  'contact.validationImageUrl':
    'لینک تصویر واردشده معتبر نیست (باید با https:// یا http:// شروع شود).',
  'contact.validationEmail': 'لطفاً یک آدرس ایمیل معتبر وارد کنید.',
  'contact.validationMobile':
    'شماره همراه واردشده معتبر نیست. نمونه صحیح: 09121234567',
  'contact.validationReplyChannels':
    'حداقل یک روش برای اعلام نتیجه انتخاب کنید.',
  'contact.validationTelegram':
    'لطفاً شناسه تلگرام معتبر وارد کنید (مثلاً @username با حداقل ۵ کاراکتر).',
  'contact.validationInstagram':
    'شناسه اینستاگرام معتبر نیست (فقط حروف، عدد، نقطه و زیرخط؛ حداکثر ۳۰ کاراکتر).',
  'contact.validationWhatsapp':
    'شماره واتساپ معتبر نیست. شماره را با کد کشور وارد کنید (مثلاً +989121234567).',
  'contact.validationWhatsappTarget': 'شماره یا شناسه واتساپ را وارد کنید.',
  'contact.validationWhatsappUsername':
    'شناسه واتساپ معتبر نیست: باید با حرف شروع شود، حداکثر ۳۵ کاراکتر باشد و فقط شامل حروف، عدد، نقطه و زیرخط باشد (بدون دو نقطه پشت‌سرهم).',
  'contact.validationWhatsappKey':
    'کلید شناسه واتساپ باید ۴ تا ۶ کاراکتر و شامل حروف یا رقم باشد.',
  'contact.uploadError': 'آپلود تصویر ناموفق بود.',

  // Resume
  'resume.title': 'رزومه محمد حسین کرمی | Senior Software Engineer',
  'resume.metaDescription':
    'رزومه محمد حسین کرمی، برنامه‌نویس ارشد نرم‌افزار و توسعه‌دهنده فول‌استک .NET؛ سابقه رهبری تیم، معماری نرم‌افزار و ساخت محصولات وب.',
  'resume.ogDescription':
    'تجربه کاری، مهارت‌ها، تحصیلات و محصولات منتخب محمد حسین کرمی.',
  'resume.kicker': 'رزومه',
  'resume.print': 'چاپ',
  'resume.download': 'دانلود PDF',
  'resume.role': 'برنامه‌نویس ارشد نرم‌افزار',
  'resume.summary':
    'برنامه‌نویس ارشد با {years} سال تجربه در طراحی، توسعه و نگهداری سامانه‌های وب و محصولات دیجیتال. متخصص .NET/C#، SQL Server، EF Core و Dapper با تجربه ساخت سرویس‌های پیام‌محور با Kafka و RabbitMQ، ارتباطات gRPC، کش با Redis و جست‌وجو با Elasticsearch؛ مسلط به فرانت‌اند مدرن با Angular و JavaScript و دارای تجربه رهبری تیم فنی. سازنده {apps} وب‌اپلیکیشن، {packages} پکیج متن‌باز، {extensions} افزونه مرورگر و {software} نرم‌افزار.',
  'resume.location': 'ایران، تهران',
  'resume.experience': 'تجربه کاری',
  'resume.projects': 'پروژه‌های شاخص',
  'resume.education': 'تحصیلات',
  'resume.skills': 'مهارت‌ها',
  'resume.languages': 'زبان‌ها',
  'resume.persian': 'فارسی',
  'resume.english': 'انگلیسی',
  'resume.native': 'زبان مادری',
  'resume.professional': 'سطح حرفه‌ای',
  'resume.products': 'محصولات منتخب',
  'resume.atAGlance': 'در یک نگاه',
  'resume.footer': 'رزومه محمد حسین کرمی · برنامه‌نویس ارشد نرم‌افزار',
  'resume.present': 'تا کنون',
  'resume.webApps': 'وب‌اپلیکیشن',
  'resume.packages': 'پکیج',
  'resume.browserExtensions': 'افزونه مرورگر',
  'resume.software': 'نرم‌افزار',
  'resume.bachelor': 'کارشناسی',
  'resume.master': 'کارشناسی ارشد',
  'resume.phd': 'دکتری',
  'resume.computerEngineering': 'مهندسی کامپیوتر',
  'resume.softwareEngineering': 'مهندسی نرم‌افزار',
  'resume.position.senior': 'مهندس ارشد نرم‌افزار',
  'resume.position.lead': 'سرپرست تیم فنی',
  'resume.position.backend': 'توسعه‌دهنده بک‌اند',
  'resume.position.fullstack': 'توسعه‌دهنده فول‌استک',
  'resume.company.freelance': 'فریلنسری',
  'resume.skill.leadership': 'Team Lead',
  'resume.highlight.senior':
    'معماری و توسعه سامانه‌های سازمانی با .NET و SQL Server\nارتقای کیفیت کد و هدایت فنی تیم محصول',
  'resume.highlight.lead':
    'رهبری تیم توسعه و برنامه‌ریزی پروژه‌های نرم‌افزاری\nتحویل پروژه‌ها و هماهنگی فنی تیم',
  'resume.highlight.backend':
    'طراحی و پیاده‌سازی APIها و سرویس‌های بک‌اند با .NET و SQL Server\nهمکاری با تیم فرانت‌اند برای یکپارچه‌سازی سرویس‌ها با Angular',
  'resume.highlight.fullstack':
    'توسعه از ابتدا تا انتهای پروژه‌های وب برای مشتریان\nساخت وب‌اپلیکیشن‌های کاربردی با .NET، SQL Server و فرانت‌اند مدرن',
  'resume.type.app': 'اپلیکیشن',
  'resume.type.extension': 'افزونه مرورگر',
  'resume.type.software': 'نرم‌افزار',
  'resume.type.package': 'پکیج',

  // Privacy
  'privacy.badge': 'سند حقوقی',
  'privacy.title': 'سیاست حفظ حریم خصوصی',
  'privacy.metaTitle': 'سیاست حفظ حریم خصوصی | محمد حسین کرمی',
  'privacy.metaDescription':
    'سیاست حفظ حریم خصوصی برنامه‌های منتشرشده توسط محمد حسین کرمی؛ داده‌ها به‌صورت محلی روی دستگاه شما ذخیره می‌شوند.',
  'privacy.lastUpdated': 'آخرین به‌روزرسانی:',
  'privacy.lastUpdatedDate': '۱۱ آبان ۱۴۰۵',
  'privacy.intro':
    'این سیاست حفظ حریم خصوصی توضیح می‌دهد که برنامه‌های منتشرشده توسط محمد حسین کرمی در {site} چگونه اطلاعات را هنگام استفاده شما مدیریت می‌کنند.',
  'privacy.section1.title': 'ما چه کسی هستیم',
  'privacy.section1.body':
    'برنامه‌ها توسط محمد حسین کرمی اداره می‌شوند. راه ارتباطی: {email}.',
  'privacy.section2.title': 'برنامه‌ها چه کاری انجام می‌دهند',
  'privacy.section2.body':
    'برنامه‌ها به‌صورت وب‌اپلیکیشن پیشرو طراحی شده‌اند و آفلاین کار می‌کنند. همه داده‌های شما به‌صورت محلی روی دستگاه خودتان و در حافظه مرورگر (برای مثال IndexedDB یا localStorage) ذخیره می‌شود. ما هیچ سروری برای نگهداری داده‌های برنامه اجرا نمی‌کنیم.',
  'privacy.section3.title': 'اطلاعاتی که جمع‌آوری می‌کنیم',
  'privacy.section3.bullet1Strong': 'داده‌هایی که در برنامه می‌سازید:',
  'privacy.section3.bullet1':
    'برای مثال کارها، چک‌لیست‌ها، یادداشت‌ها و تراکنش‌های مالی. این داده‌ها روی دستگاه شما می‌مانند.',
  'privacy.section3.bullet2Strong': 'پشتیبان‌گیری اختیاری از Google Drive:',
  'privacy.section3.bullet2':
    'اگر پشتیبان‌گیری را فعال کنید، با حساب گوگل خود وارد می‌شوید. برنامه فقط به این دسترسی درخواست می‌کند:',
  'privacy.section3.bullet3':
    'ما نام، نشانی ایمیل، مخاطبان یا هیچ اطلاعات نمایه دیگری را از حساب گوگل شما جمع‌آوری نمی‌کنیم. شناسه‌های تبلیغاتی را نیز جمع‌آوری نمی‌کنیم.',
  'privacy.section4.title': 'پشتیبان‌گیری Google Drive چگونه کار می‌کند',
  'privacy.section4.bullet1':
    'برنامه یک فایل پشتیبان از داده‌های شما را در پوشه پنهان «Application Data» (appDataFolder) درایو گوگل خودتان ذخیره می‌کند.',
  'privacy.section4.bullet2':
    'این پوشه خصوصی برنامه است. ما به سایر فایل‌های درایو شما دسترسی نداریم و برنامه‌های دیگر هم این پوشه را نمی‌بینند.',
  'privacy.section4.bullet3':
    'فایل پشتیبان فقط توسط برنامه‌ای که در مرورگر شما اجرا می‌شود و با توکن دسترسی صادرشده از سوی گوگل برای دستگاه شما ساخته، به‌روزرسانی و خوانده می‌شود. داده‌ها مستقیماً بین مرورگر شما و گوگل جابه‌جا می‌شوند و از هیچ سروری که ما اداره می‌کنیم عبور نمی‌کنند.',
  'privacy.section4.bullet4':
    'هر زمان بخواهید می‌توانید اتصال را قطع کنید. همچنین می‌توانید با حذف داده‌های برنامه در تنظیمات حساب گوگل (Security > Third-party apps with account access یا Google Drive > Settings > Manage apps) پشتیبان را پاک کنید.',
  'privacy.section5.title': 'چگونه از اطلاعات استفاده می‌کنیم',
  'privacy.section5.body':
    'ما از داده‌های شما فقط برای ارائه قابلیت‌های برنامه (ذخیره محلی محتوای شما و ساخت و بازیابی پشتیبان) استفاده می‌کنیم. داده‌های شما را نمی‌فروشیم و از آن‌ها برای تبلیغات، پروفایل‌سازی یا تحلیل استفاده نمی‌کنیم.',
  'privacy.section6.title': 'سیاست داده کاربر سرویس‌های API گوگل',
  'privacy.section6.body':
    'استفاده و انتقال اطلاعات دریافتی از APIهای گوگل توسط برنامه‌ها به هر برنامه دیگر، تابع {policy} از جمله الزامات استفاده محدود (Limited Use) خواهد بود.',
  'privacy.section6.policy': 'سیاست داده کاربر سرویس‌های API گوگل',
  'privacy.section7.title': 'اشتراک‌گذاری و افشا',
  'privacy.section7.body':
    'ما داده‌های شما را با اشخاص ثالث به اشتراک نمی‌گذاریم، نمی‌فروشیم، اجاره نمی‌دهیم و منتقل نمی‌کنیم. پشتیبان شما فقط در درایو گوگل خودتان نگهداری می‌شود و تابع سیاست حریم خصوصی خود گوگل است.',
  'privacy.section8.title': 'نگهداری و حذف داده‌ها',
  'privacy.section8.bullet1':
    'داده‌های محلی تا زمانی که داده‌های مرورگر را پاک کنید یا برنامه را حذف کنید، روی دستگاه شما می‌مانند.',
  'privacy.section8.bullet2':
    'پشتیبان Google Drive شما تا زمانی که آن را حذف کنید یا دسترسی برنامه را لغو کنید، باقی می‌ماند.',
  'privacy.section8.bullet3':
    'برای درخواست کمک در حذف داده‌ها، با {email} تماس بگیرید.',
  'privacy.section9.title': 'امنیت',
  'privacy.section9.body':
    'داده‌ها از طریق HTTPS منتقل می‌شوند. هیچ روش ذخیره‌سازی کاملاً امن نیست و مسئولیت محافظت از دستگاه و حساب گوگل شما بر عهده خودتان است.',
  'privacy.section10.title': 'کودکان',
  'privacy.section10.body':
    'برنامه‌ها برای کودکان زیر ۱۳ سال طراحی نشده‌اند و ما آگاهانه داده‌ای از آن‌ها جمع‌آوری نمی‌کنیم.',
  'privacy.section11.title': 'تغییرات',
  'privacy.section11.body':
    'ممکن است این سیاست را به‌روزرسانی کنیم. تاریخ «آخرین به‌روزرسانی» نسخه جدید را نشان می‌دهد.',
  'privacy.section12.title': 'تماس',
  'privacy.section12.name': 'محمد حسین کرمی',
  'privacy.section12.email': 'ایمیل:',
  'privacy.section12.website': 'وب‌سایت:',
  'privacy.footerRights': '© ۱۴۰۵ محمد حسین کرمی. همه حقوق محفوظ است.',
  'privacy.footerBack': 'بازگشت به mhkarami97.ir',

  // Extension Privacy Policy
  'extensionPrivacy.badge': 'سیاست حفظ حریم خصوصی افزونه',
  'extensionPrivacy.backToProduct': 'بازگشت به صفحه افزونه',
  'extensionPrivacy.notFoundTitle': 'سیاست حفظ حریم خصوصی یافت نشد',
  'extensionPrivacy.notFoundDesc':
    'برای افزونه «{slug}» سیاست حفظ حریم خصوصی ثبت نشده است.',
};

const en: Dictionary = {
  // Common
  'common.home': 'Home',
  'common.back': 'Back',
  'common.backHome': 'Back to home',
  'common.contact': 'Contact me',
  'common.resume': 'View resume',
  'common.donate': 'Donate',
  'common.downloadResume': 'Download resume',
  'common.language': 'Language',
  'common.persian': 'فارسی',
  'common.english': 'English',
  'common.switchLanguage': 'Change language',
  'common.theme': 'Theme',
  'common.changeTheme': 'Change theme',
  'common.darkMode': 'Dark mode',
  'common.lightMode': 'Light mode',
  'common.default': 'Default',
  'common.seeAll': 'See all',
  'common.author': 'Author',
  'common.allRightsReserved': 'All rights reserved.',
  'common.close': 'Close',

  // Home
  'home.bio': 'Senior Software Engineer · Full-stack .NET Developer',

  // Cards / home
  'card.skills': 'Skills',
  'card.experience': 'Experience',
  'card.education': 'Education',
  'card.certification': 'Certifications',
  'card.sites': 'Sites',
  'card.tools': 'Tools',
  'card.publications': 'Publications',
  'card.articles': 'My articles',
  'card.noRecentPost': 'No recent posts',
  'card.githubProjects': 'GitHub projects',
  'card.externalProjects': 'Projects',
  'card.apps': 'Apps',
  'card.games': 'Games',
  'card.nuget': 'NuGet',
  'card.browserExtensions': 'Browser extensions',
  'card.npm': 'NPM',
  'card.jetbrains': 'JetBrains',
  'card.software': 'Software',
  'card.telegramBots': 'Telegram bots',
  'card.telegramChannels': 'Telegram channels',
  'card.products': 'Products',

  // Product detail
  'product.notFoundTitle': 'Product not found',
  'product.notFoundDesc':
    'No page was found for “{slug}”. The address may be incorrect, or the product may have changed.',
  'product.webApp': 'Web app',
  'product.screenshots': 'Screenshots',
  'product.banners': 'Share banners',
  'product.bannersDesc':
    'Ready-made banners in different sizes for stories, posts and social media',
  'product.bannerSquare': 'Square',
  'product.bannerHorizontal': 'Horizontal',
  'product.bannerStory': 'Story',
  'product.bannerAlt': '{name} - {size} banner ({theme})',
  'product.bannerDark': 'Dark',
  'product.bannerLight': 'Light',
  'product.bannerDownload': 'Download banner',
  'product.bannerOpen': 'View banner at full size',
  'product.zoom': 'Zoom',
  'product.prevImage': 'Previous image',
  'product.nextImage': 'Next image',
  'product.viewImage': 'View image {index}',
  'product.thumbnail': 'Thumbnail {index}',
  'product.loadingPreview': 'Loading preview image...',
  'product.viewActualSize': 'View at actual size',
  'product.clickToView': 'Click to view at actual size',
  'product.features': 'Key features and capabilities',
  'product.about': 'About {name}',
  'product.otherProjects': 'Related projects',
  'product.viewAll': 'View all',
  'product.reportIssue':
    'Report an issue or suggest a new feature for this product',
  'product.reportIssueQuery': 'Report an issue or suggestion about {name}',
  'product.privacyPolicy': 'Privacy Policy',
  'product.designedBy': 'Designed by',
  'product.imageAlt': '{name} - image {index}',
  'product.fullscreenAlt': '{name} - fullscreen {index}',
  'product.closeEsc': 'Close (Esc)',
  'product.categoryApp': 'App',
  'product.categoryWebsite': 'Website',
  'product.getAndroidSub': 'Get the Android version',
  'product.getAndroid': 'Download from Cafe Bazaar',
  'product.webSub': 'Get the iPhone and web version',
  'product.web': 'Web version',
  'product.getJetbrains': 'Get it on JetBrains Marketplace',
  'product.getJetbrainsSub': 'Official plugin for Rider and IntelliJ',
  'product.downloadWindows': 'Download for Windows',
  'product.downloadWindowsSub': 'Official Windows release (GitHub Releases)',
  'product.viewNuget': 'View on NuGet Gallery',
  'product.viewNugetSub': 'Install with dotnet add package',
  'product.viewNpm': 'View on npm Registry',
  'product.viewNpmSub': 'Install with npm i',
  'product.installEdge': 'Get it from Microsoft Edge Add-ons',
  'product.installEdgeSub': 'Browser extension for Edge',
  'product.installChrome': 'Get it from Chrome Web Store',
  'product.installChromeSub': 'Browser extension for Chrome',
  'product.chromeComingSoon': 'Coming soon',
  'product.openBot': 'Open the Telegram bot',
  'product.openBotSub': 'Free to use on Telegram',
  'product.openWebsite': 'Visit the official website',
  'product.openWebsiteSub': 'View it online in your browser',
  'product.viewProduct': 'View and use the product',
  'product.viewProductSub': 'Direct link to the product page',

  // Apps page
  'apps.title': 'Apps & Tools | Mohammad Hossein Karami',
  'apps.metaDescription':
    'Browse all apps by Mohammad Hossein Karami with category filters and search; open any app to see details, screenshots, and download links.',
  'apps.badge': 'App Library',
  'apps.breadcrumb': 'Apps',
  'apps.heroTitle': 'Apps',
  'apps.heroDescription':
    'Browse apps by category or find one quickly with search. Open any app to see its details, screenshots, and download links.',
  'apps.statsApps': 'Apps',
  'apps.statsCategories': 'Categories',
  'apps.searchLabel': 'Search apps',
  'apps.searchPlaceholder': 'Search by app name, feature, or topic...',
  'apps.clearSearch': 'Clear search',
  'apps.filterAria': 'Filter by category',
  'apps.all': 'All',
  'apps.resultsCount': '{count} apps',
  'apps.clearFilters': 'Clear filters',
  'apps.emptyTitle': 'No apps found',
  'apps.emptyDescription': 'Try a different search term or category.',
  'apps.viewApp': 'View details',
  'apps.quickDownload': 'Quick download',
  'apps.featured': 'Featured for you',
  'apps.footerNote':
    'Click any app to see screenshots, features, and download links.',

  // Websites page
  'websites.title': 'Websites & Web Projects | Mohammad Hossein Karami',
  'websites.metaDescription':
    'Browse websites and web projects by Mohammad Hossein Karami, including the blog, library, travelogue, and iTarfand, with search and category filters; open any site for details.',
  'websites.badge': 'Website Library',
  'websites.breadcrumb': 'Websites',
  'websites.heroTitle': 'Websites',
  'websites.heroDescription':
    'Browse websites by category or find one quickly with search. Open any site to see its details, screenshots, and link.',
  'websites.statsWebsites': 'Websites',
  'websites.statsCategories': 'Categories',
  'websites.searchLabel': 'Search websites',
  'websites.searchPlaceholder': 'Search by site name, topic, or feature...',
  'websites.clearSearch': 'Clear search',
  'websites.filterAria': 'Filter by category',
  'websites.all': 'All',
  'websites.resultsCount': '{count} websites',
  'websites.clearFilters': 'Clear filters',
  'websites.emptyTitle': 'No websites found',
  'websites.emptyDescription': 'Try a different search term or category.',
  'websites.viewItem': 'View details',
  'websites.footerNote':
    'Click any website to see screenshots, features, and its link.',

  // Browser extensions page
  'extensions.title': 'Browser Extensions | Mohammad Hossein Karami',
  'extensions.metaDescription':
    'Browse browser extensions by Mohammad Hossein Karami for Chrome and Edge with search and category filters; open any extension for details, screenshots, and install link.',
  'extensions.badge': 'Browser Extension Library',
  'extensions.breadcrumb': 'Browser Extensions',
  'extensions.heroTitle': 'Browser Extensions',
  'extensions.heroDescription':
    'Browse browser extensions by category or find one quickly with search. Open any extension to see its details, screenshots, and install link.',
  'extensions.statsItems': 'Extensions',
  'extensions.statsCategories': 'Categories',
  'extensions.searchLabel': 'Search browser extensions',
  'extensions.searchPlaceholder':
    'Search by extension name, feature, or browser...',
  'extensions.clearSearch': 'Clear search',
  'extensions.filterAria': 'Filter by category',
  'extensions.all': 'All',
  'extensions.resultsCount': '{count} extensions',
  'extensions.clearFilters': 'Clear filters',
  'extensions.emptyTitle': 'No extensions found',
  'extensions.emptyDescription': 'Try a different search term or category.',
  'extensions.viewItem': 'View details',
  'extensions.quickDownload': 'Quick install',
  'extensions.featured': 'Featured for you',
  'extensions.footerNote':
    'Click any browser extension to see screenshots, features, and its install link.',

  // Software page
  'software.title': 'Software | Mohammad Hossein Karami',
  'software.metaDescription':
    'Browse Windows software by Mohammad Hossein Karami with search and category filters; open any app to see details, screenshots, and download link.',
  'software.badge': 'Software Library',
  'software.breadcrumb': 'Software',
  'software.heroTitle': 'Software',
  'software.heroDescription':
    'Browse software by category or find one quickly with search. Open any app to see its details, screenshots, and download link.',
  'software.statsItems': 'Software',
  'software.statsCategories': 'Categories',
  'software.searchLabel': 'Search software',
  'software.searchPlaceholder': 'Search by software name, feature, or topic...',
  'software.clearSearch': 'Clear search',
  'software.filterAria': 'Filter by category',
  'software.all': 'All',
  'software.resultsCount': '{count} software',
  'software.clearFilters': 'Clear filters',
  'software.emptyTitle': 'No software found',
  'software.emptyDescription': 'Try a different search term or category.',
  'software.viewItem': 'View details',
  'software.quickDownload': 'Quick download',
  'software.featured': 'Featured for you',
  'software.footerNote':
    'Click any software title to see screenshots, features, and its download link.',

  // JetBrains extensions page
  'jetbrains.title': 'Rider & JetBrains Extensions | Mohammad Hossein Karami',
  'jetbrains.metaDescription':
    'Browse JetBrains and Rider extensions by Mohammad Hossein Karami with search and category filters; open any extension for details, screenshots, and install link.',
  'jetbrains.badge': 'JetBrains Extension Library',
  'jetbrains.breadcrumb': 'Rider Extensions',
  'jetbrains.heroTitle': 'Rider & JetBrains Extensions',
  'jetbrains.heroDescription':
    'Browse Rider and JetBrains extensions by category or find one quickly with search. Open any extension to see its details, screenshots, and install link.',
  'jetbrains.statsItems': 'Extensions',
  'jetbrains.statsCategories': 'Categories',
  'jetbrains.searchLabel': 'Search JetBrains extensions',
  'jetbrains.searchPlaceholder': 'Search by extension name, IDE, or feature...',
  'jetbrains.clearSearch': 'Clear search',
  'jetbrains.filterAria': 'Filter by category',
  'jetbrains.all': 'All',
  'jetbrains.resultsCount': '{count} extensions',
  'jetbrains.clearFilters': 'Clear filters',
  'jetbrains.emptyTitle': 'No extensions found',
  'jetbrains.emptyDescription': 'Try a different search term or category.',
  'jetbrains.viewItem': 'View details',
  'jetbrains.quickDownload': 'Quick install',
  'jetbrains.featured': 'Featured for you',
  'jetbrains.footerNote':
    'Click any JetBrains extension to see screenshots, features, and its install link.',

  // NuGet packages page
  'nuget.title': 'NuGet Packages | Mohammad Hossein Karami',
  'nuget.metaDescription':
    'Browse NuGet packages by Mohammad Hossein Karami for .NET and C# with search and category filters; open any package for details, screenshots, and install link.',
  'nuget.badge': 'NuGet Package Library',
  'nuget.breadcrumb': 'NuGet Packages',
  'nuget.heroTitle': 'NuGet Packages',
  'nuget.heroDescription':
    'Browse NuGet packages by category or find one quickly with search. Open any package to see its details, screenshots, and install link.',
  'nuget.statsItems': 'Packages',
  'nuget.statsCategories': 'Categories',
  'nuget.searchLabel': 'Search NuGet packages',
  'nuget.searchPlaceholder': 'Search by package name, feature, or topic...',
  'nuget.clearSearch': 'Clear search',
  'nuget.filterAria': 'Filter by category',
  'nuget.all': 'All',
  'nuget.resultsCount': '{count} packages',
  'nuget.clearFilters': 'Clear filters',
  'nuget.emptyTitle': 'No packages found',
  'nuget.emptyDescription': 'Try a different search term or category.',
  'nuget.viewItem': 'View details',
  'nuget.quickDownload': 'Get from NuGet',
  'nuget.featured': 'Featured for you',
  'nuget.footerNote':
    'Click any NuGet package to see screenshots, features, and its install link.',

  // Contact page
  'contact.title': 'Contact me and report an issue | Mohammad Hossein Karami',
  'contact.metaDescription':
    'Contact form, bug reports, feature requests, and collaboration inquiries for Mohammad Hossein Karami.',
  'contact.ogDescription':
    'Report a bug, suggest a new feature, or send a collaboration request directly.',
  'contact.badge': 'Sent directly to email',
  'contact.heroTitle': 'Contact me and share feedback',
  'contact.heroDescription':
    'If you found a problem in one of my projects, have an idea for a new feature, or would like to collaborate, send the details here and I will reply by email, Telegram, Instagram, or WhatsApp.',
  'contact.breadcrumb': 'Contact & support',
  'contact.categoryLabel': 'Topic category',
  'contact.categoryAria': 'Topic category',
  'contact.appLabel': 'Related app',
  'contact.appPlaceholder': 'Search or type an app name...',
  'contact.appHint':
    'Optional; if the app is not listed, type its name yourself.',
  'contact.appEmpty': 'No app found with that name; you can still use it.',
  'contact.appClear': 'Clear app',
  'contact.cat.bug': 'Bug report',
  'contact.cat.bugShort': 'Bug report',
  'contact.cat.bugTitle':
    'For example: a page fails to open or a download button does not work',
  'contact.cat.bugHint':
    'Please describe exactly what you did, what error you saw, and which device or browser you were using.',
  'contact.cat.feature': 'Feature request',
  'contact.cat.featureShort': 'New feature',
  'contact.cat.featureTitle': 'For example: add PDF export or a new theme',
  'contact.cat.featureHint':
    'Describe the idea or feature you have in mind and the problem it would solve for you.',
  'contact.cat.collaboration': 'Collaboration request',
  'contact.cat.collaborationShort': 'Collaboration',
  'contact.cat.collaborationTitle':
    'For example: collaborate on a web or app project',
  'contact.cat.collaborationHint':
    'Tell me about the project, the type of collaboration, the timeline, or any relevant links.',
  'contact.cat.question': 'Question and guidance',
  'contact.cat.questionShort': 'Question',
  'contact.cat.questionTitle':
    'For example: a question about how to use one of the tools',
  'contact.cat.questionHint':
    'Write your question in detail so I can help you faster and more accurately.',
  'contact.cat.other': 'Other',
  'contact.cat.otherShort': 'Other',
  'contact.cat.otherTitle': 'Write the subject of your message...',
  'contact.cat.otherHint':
    'Share any message, feedback, or suggestion you have in detail.',
  'contact.titleLabel': 'Subject',
  'contact.descriptionLabel': 'Full description',
  'contact.chars': '{count} characters',
  'contact.imageLabel': 'Image or screenshot',
  'contact.optional': '(optional)',
  'contact.uploadFile': 'Choose an image file',
  'contact.imageLink': 'Image link',
  'contact.processing': 'Optimizing and preparing your image...',
  'contact.dropHint': 'Click to choose an image or drop it here',
  'contact.dropSub': 'Image of item',
  'contact.changeImage': 'Change image',
  'contact.remove': 'Remove',
  'contact.imagePreviewAlt': 'Attached image preview',
  'contact.imageUrlHint':
    'If you have already uploaded the image elsewhere, enter its direct link here.',
  'contact.emailLabel': 'Your email',
  'contact.emailHint':
    'Your email is used only to record the request and follow up with you.',
  'contact.mobileLabel': 'Your mobile number',
  'contact.mobileHint':
    'Optional; if you provide a valid Iranian mobile number, I may contact you on it if needed.',
  'contact.replyLabel': 'How should I reply to you?',
  'contact.replyAria': 'Reply method',
  'contact.reply.email': 'Email',
  'contact.reply.telegram': 'Telegram',
  'contact.reply.instagram': 'Instagram',
  'contact.reply.whatsapp': 'WhatsApp',
  'contact.replyHint': 'You can choose one or more methods.',
  'contact.telegramLabel': 'Your Telegram username',
  'contact.telegramHintPrefix': 'Enter your Telegram username with',
  'contact.telegramHintMiddle': 'or as a link',
  'contact.telegramHintSuffix':
    'and make sure messages from unknown accounts are not blocked in your Telegram privacy settings.',
  'contact.instagramLabel': 'Your Instagram username',
  'contact.instagramHint':
    'Enter the username with @ or paste your Instagram profile link.',
  'contact.whatsappBlockTitle': 'WhatsApp',
  'contact.whatsappPhoneLabel': 'WhatsApp number',
  'contact.whatsappUsernameLabel': 'WhatsApp username',
  'contact.whatsappUsernameKeyLabel': 'Username key (optional)',
  'contact.whatsappUsernameKeyHint':
    'Needed for the first message only if a username key is enabled on that account.',
  'contact.whatsappHint':
    'Enter at least one of the number or username. Type the username exactly as it is set on WhatsApp (up to 35 characters, starting with a letter).',
  'contact.requiredNote': 'Fields marked with',
  'contact.requiredNoteSuffix': 'are required.',
  'contact.submit': 'Send message',
  'contact.submitting': 'Sending...',
  'contact.directWays': 'Other direct contact options:',
  'contact.successTitle': 'Your message was sent successfully!',
  'contact.successDescription':
    'Thank you for your time. Your message has been received, and I will get back to you through the method you chose.',
  'contact.summaryCategory': 'Category:',
  'contact.summaryTitle': 'Subject:',
  'contact.summaryReply': 'Reply method:',
  'contact.summaryMobile': 'Mobile:',
  'contact.summaryImage': 'Image status:',
  'contact.summaryApp': 'App:',
  'contact.sendAnother': 'Send another message',
  'contact.backHome': 'Back to home',
  'contact.imageNone': 'None',
  'contact.imageLinkSent': 'Image link sent',
  'contact.imageUploadedFull': 'Uploaded at full quality (link)',
  'contact.imageAttached': 'Image attached ({size})',
  'contact.replyValue.email': 'Email ({value})',
  'contact.replyValue.telegram': 'Telegram ({value})',
  'contact.replyValue.instagram': 'Instagram ({value})',
  'contact.replyValue.whatsapp': 'WhatsApp ({value})',
  'contact.replyJoin': ' and ',
  'contact.errorSendPrefix': 'Sending failed:',
  'contact.errorSendGeneric':
    'Sorry, something went wrong while sending your message. Please try again.',
  'contact.errorRequestPrefix': 'Send error:',
  'contact.errorNetwork':
    'Could not reach the server. Please check your internet connection and try again.',
  'contact.errorImageRead': 'The selected image could not be read.',
  'contact.errorBrowserImage':
    'Your browser does not support image processing.',
  'contact.errorFileType':
    'Please choose a standard image (PNG, JPG, WebP, or GIF).',
  'contact.errorFileSize': 'The selected file ({size}) is larger than 12 MB.',
  'contact.errorImageProcess':
    'There was a problem processing the image. Please choose another one.',
  'contact.validationTitle':
    'Please enter a short, clear subject (at least 3 characters).',
  'contact.validationDescription':
    'Please describe the issue in more detail (at least 10 characters).',
  'contact.validationImageUrl':
    'The image link is not valid (it must start with https:// or http://).',
  'contact.validationEmail': 'Please enter a valid email address.',
  'contact.validationMobile':
    'The mobile number is not valid. Example: 09121234567',
  'contact.validationReplyChannels': 'Please choose at least one reply method.',
  'contact.validationTelegram':
    'Please enter a valid Telegram username (for example @username with at least 5 characters).',
  'contact.validationInstagram':
    'The Instagram username is not valid (letters, digits, periods and underscores only; up to 30 characters).',
  'contact.validationWhatsapp':
    'The WhatsApp number is not valid. Enter the number with its country code (for example +989121234567).',
  'contact.validationWhatsappTarget': 'Enter a WhatsApp number or username.',
  'contact.validationWhatsappUsername':
    'The WhatsApp username is not valid: it must start with a letter, be at most 35 characters, and contain only letters, digits, periods and underscores (no consecutive periods).',
  'contact.validationWhatsappKey':
    'The WhatsApp username key must be 4 to 6 characters and contain letters or digits.',
  'contact.uploadError': 'Image upload failed.',

  // Resume
  'resume.title': 'Mohammad Hossein Karami | Senior Software Engineer',
  'resume.metaDescription':
    'Resume of Mohammad Hossein Karami, senior software engineer and full-stack .NET developer with experience in team leadership, software architecture, and building web products.',
  'resume.ogDescription':
    'Work experience, skills, education, and selected products by Mohammad Hossein Karami.',
  'resume.kicker': 'Resume',
  'resume.print': 'Print',
  'resume.download': 'Download PDF',
  'resume.role': 'Senior Software Engineer',
  'resume.summary':
    'Senior software engineer with {years} years of experience designing, building, and maintaining web systems and digital products. Specialized in .NET/C#, SQL Server, EF Core, and Dapper, with hands-on experience building message-driven services with Kafka and RabbitMQ, gRPC integrations, Redis caching, and Elasticsearch search. Comfortable building modern front ends with Angular and JavaScript, with a track record of technical leadership and shipping {apps} web apps, {packages} open-source packages, {extensions} browser extensions, and {software} desktop tools.',
  'resume.location': 'Iran, Tehran',
  'resume.experience': 'Work experience',
  'resume.projects': 'Selected projects',
  'resume.education': 'Education',
  'resume.skills': 'Skills',
  'resume.languages': 'Languages',
  'resume.persian': 'Persian',
  'resume.english': 'English',
  'resume.native': 'Native',
  'resume.professional': 'Professional',
  'resume.products': 'Selected products',
  'resume.atAGlance': 'At a glance',
  'resume.footer': 'Mohammad Hossein Karami · Senior Software Engineer',
  'resume.present': 'Present',
  'resume.webApps': 'Web apps',
  'resume.packages': 'Packages',
  'resume.browserExtensions': 'Browser extensions',
  'resume.software': 'Software',
  'resume.bachelor': "Bachelor's",
  'resume.master': "Master's",
  'resume.phd': 'PhD',
  'resume.computerEngineering': 'Computer Engineering',
  'resume.softwareEngineering': 'Software Engineering',
  'resume.position.senior': 'Senior Software Engineer',
  'resume.position.lead': 'Team Lead',
  'resume.position.backend': 'Backend Developer',
  'resume.position.fullstack': 'Full-Stack Developer',
  'resume.company.freelance': 'Freelance',
  'resume.skill.leadership': 'Team Leadership',
  'resume.highlight.senior':
    'Architecting and developing enterprise systems with .NET and SQL Server\nImproving code quality and providing technical leadership for the product team',
  'resume.highlight.lead':
    'Leading the development team and planning software projects\nDelivering projects and coordinating technical execution',
  'resume.highlight.backend':
    'Designing and implementing APIs and backend services with .NET and SQL Server\nCollaborating with front-end teams to integrate services with Angular',
  'resume.highlight.fullstack':
    'Building web projects end to end for clients\nShipping practical web apps with .NET, SQL Server, and modern front-end tooling',
  'resume.type.app': 'App',
  'resume.type.extension': 'Browser extension',
  'resume.type.software': 'Software',
  'resume.type.package': 'Package',

  // Privacy
  'privacy.badge': 'Legal Document',
  'privacy.title': 'Privacy Policy',
  'privacy.metaTitle': 'Privacy Policy | Mohammad Hossein Karami',
  'privacy.metaDescription':
    'Privacy Policy for the apps published by Mohammad Hossein Karami. All data is stored locally on your device.',
  'privacy.lastUpdated': 'Last updated:',
  'privacy.lastUpdatedDate': 'November 2, 2026',
  'privacy.intro':
    'This Privacy Policy describes how the applications published by Mohammad Hossein Karami at {site} handle information when you use them.',
  'privacy.section1.title': 'Who we are',
  'privacy.section1.body':
    'The apps are operated by Mohammad Hossein Karami. Contact: {email}.',
  'privacy.section2.title': 'What the apps do',
  'privacy.section2.body':
    'The apps are Progressive Web Apps (PWAs) that work offline. All of your data is stored locally on your device, in your browser storage (for example IndexedDB or localStorage). We do not run servers that store your application data.',
  'privacy.section3.title': 'Information we collect',
  'privacy.section3.bullet1Strong': 'Data you create in the app:',
  'privacy.section3.bullet1':
    'For example tasks, checklists, notes, and financial entries. This data stays on your device.',
  'privacy.section3.bullet2Strong': 'Optional Google Drive backup:',
  'privacy.section3.bullet2':
    'If you choose to enable backup, you sign in with your Google Account. The app requests only the following scope:',
  'privacy.section3.bullet3':
    'We do not collect your name, email address, contacts, or any other profile information from your Google Account. We do not collect advertising identifiers.',
  'privacy.section4.title': 'How the Google Drive backup works',
  'privacy.section4.bullet1':
    'The app stores a backup file of your data in the hidden "Application Data" folder (appDataFolder) of your own Google Drive.',
  'privacy.section4.bullet2':
    'This folder is private to the app. We do not have access to your other Drive files, and other apps cannot see this folder.',
  'privacy.section4.bullet3':
    'The backup file is created, updated, and read only by the app running in your browser, using an access token issued by Google to your device. Data travels directly between your browser and Google and does not pass through any server operated by us.',
  'privacy.section4.bullet4':
    "You can disconnect at any time. You can also delete the backup by removing the app's data in your Google Account settings (Security > Third-party apps with account access, or Google Drive > Settings > Manage apps).",
  'privacy.section5.title': 'How we use information',
  'privacy.section5.body':
    "We use your data only to provide the apps' features (storing your content locally and creating and restoring your backup). We do not sell your data or use it for advertising, profiling, or analytics.",
  'privacy.section6.title': 'Google API Services User Data Policy',
  'privacy.section6.body':
    "The apps' use and transfer to any other app of information received from Google APIs will adhere to the {policy}, including the Limited Use requirements.",
  'privacy.section6.policy': 'Google API Services User Data Policy',
  'privacy.section7.title': 'Sharing and disclosure',
  'privacy.section7.body':
    "We do not share, sell, rent, or transfer your data to third parties. Your backup is stored only in your own Google Drive and is subject to Google's own privacy policy.",
  'privacy.section8.title': 'Data retention and deletion',
  'privacy.section8.bullet1':
    'Local data remains on your device until you clear your browser data or uninstall the app.',
  'privacy.section8.bullet2':
    "Your Google Drive backup remains until you delete it or revoke the app's access.",
  'privacy.section8.bullet3': 'To request help with deletion, contact {email}.',
  'privacy.section9.title': 'Security',
  'privacy.section9.body':
    'Data is transferred over HTTPS. No method of storage is completely secure, and you are responsible for protecting your device and Google Account.',
  'privacy.section10.title': 'Children',
  'privacy.section10.body':
    'The apps are not directed to children under 13, and we do not knowingly collect data from them.',
  'privacy.section11.title': 'Changes',
  'privacy.section11.body':
    'We may update this policy. The "Last updated" date shows the latest version.',
  'privacy.section12.title': 'Contact',
  'privacy.section12.name': 'Mohammad Hossein Karami',
  'privacy.section12.email': 'Email:',
  'privacy.section12.website': 'Website:',
  'privacy.footerRights':
    '© 2026 Mohammad Hossein Karami. All rights reserved.',
  'privacy.footerBack': 'Back to mhkarami97.ir',

  // Extension Privacy Policy
  'extensionPrivacy.badge': 'Extension Privacy Policy',
  'extensionPrivacy.backToProduct': 'Back to extension page',
  'extensionPrivacy.notFoundTitle': 'Privacy Policy Not Found',
  'extensionPrivacy.notFoundDesc':
    'No privacy policy is registered for the extension "{slug}".',
};

export const translations: Record<'fa' | 'en', Dictionary> = { fa, en };

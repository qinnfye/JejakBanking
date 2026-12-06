export type Language = 'en' | 'bm';
export type TracingPolicy = 'FIFO' | 'Pro-rata';
export type AppScreen = 'login' | 'tracker' | 'history' | 'map';
export type TransactionRail = 'DuitNow QR' | 'E-Wallet' | 'Payout' | 'Transfer';
export type BillingCycle = 'December 2026' | 'November 2026' | 'October 2026';

export interface PocketItem {
  id: string;
  name: string;
  shortName: string;
  balance: number;
  budget: number;
  icon: string;
  accentColor: 'primary' | 'secondary' | 'tertiary';
  isProtected?: boolean;
  subtitle?: string;
}

export interface TransactionItem {
  id: string;
  shortId: string;
  merchant: string;
  shortMerchant?: string;
  amount: number; // positive = inflow, negative = outflow
  rail: TransactionRail;
  historyRail: 'Inflow' | 'DuitNow QR' | 'E-Wallet' | 'Transfer';
  pocket: string;
  shortPocket?: string;
  dateGroup: string;
  dateLabel: string;
  timeLabel: string;
  cycle: BillingCycle;
  icon: string;
  sourceFifo: string;
  sourceProRata: string;
  hop: string;
  recalled?: boolean;
  geoPinId?: string;
}

export interface ConsentItem {
  id: string;
  provider: string;
  expires: string;
  status: 'Active' | 'Paused';
  balance: number;
  scope: string;
}

export interface MapPinItem {
  id: string;
  title: string;
  shortTitle: string;
  labelDesktop: string;
  labelMobile: string;
  coords: string;
  distance: string;
  shortDistance: string;
  ledgerRef: string;
  status: 'Verified Device' | 'Matched GPS' | 'Verified Rail' | 'Distance Alert' | 'Trusted Contact' | 'Network Node' | 'Verified by You';
  isUser?: boolean;
  isAlert?: boolean;
  desktopPos: { x: number; y: number; textX: number; textY: number };
  mobilePos?: { x: number; y: number; textX: number; textY: number };
  arcDesktop?: string;
  arcMobile?: string;
  timeLabel?: string;
}

export const INITIAL_POCKETS: PocketItem[] = [
  {
    id: 'petrol',
    name: 'Petrol & Rider Ops',
    shortName: 'Petrol & Ops',
    balance: 412.80,
    budget: 600,
    icon: 'two_wheeler',
    accentColor: 'primary',
  },
  {
    id: 'makan',
    name: 'Makan & Groceries',
    shortName: 'Makan',
    balance: 585.40,
    budget: 750,
    icon: 'restaurant',
    accentColor: 'secondary',
  },
  {
    id: 'tabung',
    name: 'Tabung Kecemasan',
    shortName: 'Tabung',
    balance: 1850.00,
    budget: 1850,
    icon: 'savings',
    accentColor: 'secondary',
    isProtected: true,
    subtitle: 'Protected · 0 outflows',
  },
  {
    id: 'family',
    name: 'Family & Bills',
    shortName: 'Family',
    balance: 640.00,
    budget: 800,
    icon: 'home',
    accentColor: 'tertiary',
  },
];

export const INITIAL_CONSENTS: ConsentItem[] = [
  {
    id: 'maybank',
    provider: 'Maybank MAE',
    expires: 'Expires 31 Mar 2027',
    status: 'Active',
    balance: 1120.00,
    scope: 'Balances, DuitNow & Instant Transfer Ledger (Read-only)',
  },
  {
    id: 'tng',
    provider: "Touch 'n Go eWallet",
    expires: 'Expires 31 Mar 2027',
    status: 'Active',
    balance: 212.30,
    scope: 'eWallet Balance, Tolls & DuitNow QR Hop Metadata',
  },
];

export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: '#JJK-2026-88412',
    shortId: '#JJK-88412',
    merchant: 'Petronas Mesra Subang',
    amount: -28.50,
    rail: 'DuitNow QR',
    historyRail: 'DuitNow QR',
    pocket: 'Petrol & Rider Ops',
    shortPocket: 'Petrol & Ops',
    dateGroup: 'Today · 5 Dec 2026',
    dateLabel: '5 Dec',
    timeLabel: '09:42 AM',
    cycle: 'December 2026',
    icon: 'local_gas_station',
    sourceFifo: 'Grab Driver Payout (2 Dec) → Petrol & Rider Ops',
    sourceProRata: '68% Grab Driver Payout + 32% Lalamove Settlement → Petrol & Rider Ops',
    hop: 'DuitNow QR · RPP-904122 (Settled)',
    geoPinId: 'pin-kl',
  },
  {
    id: '#JJK-2026-88405',
    shortId: '#JJK-88405',
    merchant: "Touch 'n Go eWallet Top-Up",
    shortMerchant: 'TnG eWallet Top-Up',
    amount: -50.00,
    rail: 'E-Wallet',
    historyRail: 'E-Wallet',
    pocket: 'Petrol & Rider Ops',
    shortPocket: 'Petrol & Ops',
    dateGroup: 'Today · 5 Dec 2026',
    dateLabel: '5 Dec',
    timeLabel: '08:10 AM',
    cycle: 'December 2026',
    icon: 'account_balance_wallet',
    sourceFifo: 'Jejak Main → Tolls & Parking',
    sourceProRata: 'Pro-rata Split (Grab + Lalamove) → Tolls & Parking',
    hop: 'DuitNow Instant · TnG 6012****4419 (First External Hop)',
  },
  {
    id: '#JJK-2026-88390',
    shortId: '#JJK-88390',
    merchant: 'Grab Driver Weekly Payout',
    shortMerchant: 'Grab Driver Payout',
    amount: 1420.00,
    rail: 'Payout',
    historyRail: 'Inflow',
    pocket: 'All',
    dateGroup: 'Yesterday · 4 Dec 2026',
    dateLabel: '4 Dec',
    timeLabel: '06:15 PM',
    cycle: 'December 2026',
    icon: 'payments',
    sourceFifo: 'External: GrabPay Malaysia (First Hop)',
    sourceProRata: 'External: GrabPay Malaysia (Auto-split 4 Pockets)',
    hop: 'DuitNow Transfer · RPP-899410 (Verified)',
    geoPinId: 'pin-pg',
  },
  {
    id: '#JJK-2026-88368',
    shortId: '#JJK-88368',
    merchant: '99 Speedmart Shah Alam',
    amount: -64.30,
    rail: 'DuitNow QR',
    historyRail: 'DuitNow QR',
    pocket: 'Makan & Groceries',
    shortPocket: 'Makan',
    dateGroup: 'Yesterday · 4 Dec 2026',
    dateLabel: '4 Dec',
    timeLabel: '05:05 PM',
    cycle: 'December 2026',
    icon: 'shopping_basket',
    sourceFifo: 'Makan & Groceries Pocket (Grab Payout Pool)',
    sourceProRata: 'Makan & Groceries Pocket (72% Grab + 28% Lalamove)',
    hop: 'DuitNow QR · RPP-894210 (Settled)',
    geoPinId: 'pin-sa',
  },
  {
    id: '#JJK-2026-88354',
    shortId: '#JJK-88354',
    merchant: 'Restoran Nasi Kandar Pelita',
    shortMerchant: 'Nasi Kandar Pelita',
    amount: -18.90,
    rail: 'DuitNow QR',
    historyRail: 'DuitNow QR',
    pocket: 'Makan & Groceries',
    shortPocket: 'Makan',
    dateGroup: 'Yesterday · 4 Dec 2026',
    dateLabel: '4 Dec',
    timeLabel: '01:20 PM',
    cycle: 'December 2026',
    icon: 'restaurant',
    sourceFifo: 'Makan & Groceries Pocket',
    sourceProRata: 'Makan & Groceries Pocket (Weighted Pool)',
    hop: 'DuitNow QR · RPP-891102 (Settled)',
    geoPinId: 'pin-kl',
  },
  {
    id: '#JJK-2026-88301',
    shortId: '#JJK-88301',
    merchant: 'Transfer to Encik Ahmad (Father)',
    shortMerchant: 'Encik Ahmad (Father)',
    amount: -350.00,
    rail: 'E-Wallet',
    historyRail: 'Transfer',
    pocket: 'Family & Bills',
    shortPocket: 'Family',
    dateGroup: '3 Dec 2026',
    dateLabel: '3 Dec',
    timeLabel: '08:05 PM',
    cycle: 'December 2026',
    icon: 'send',
    sourceFifo: 'Family & Bills Pocket',
    sourceProRata: 'Family & Bills Pocket (Pro-rata Allocation)',
    hop: 'DuitNow Instant · Maybank 1140****8821 (First External Hop)',
    geoPinId: 'pin-kch',
  },
  {
    id: '#JJK-2026-88274',
    shortId: '#JJK-88274',
    merchant: 'Lalamove Rider Settlement',
    amount: 620.00,
    rail: 'Payout',
    historyRail: 'Inflow',
    pocket: 'All',
    dateGroup: '3 Dec 2026',
    dateLabel: '3 Dec',
    timeLabel: '04:30 PM',
    cycle: 'December 2026',
    icon: 'local_shipping',
    sourceFifo: 'External: Lalamove MY (First Hop)',
    sourceProRata: 'External: Lalamove MY (Weighted Split)',
    hop: 'DuitNow Transfer · RPP-882011 (Verified)',
  },
  // November 2026 billing cycle records
  {
    id: '#JJK-2026-77210',
    shortId: '#JJK-77210',
    merchant: 'Grab Driver Weekly Payout',
    amount: 1380.00,
    rail: 'Payout',
    historyRail: 'Inflow',
    pocket: 'All',
    dateGroup: '28 Nov 2026',
    dateLabel: '28 Nov',
    timeLabel: '06:00 PM',
    cycle: 'November 2026',
    icon: 'payments',
    sourceFifo: 'External: GrabPay Malaysia (First Hop)',
    sourceProRata: 'External: GrabPay Malaysia (Auto-split)',
    hop: 'DuitNow Transfer · RPP-772100 (Verified)',
  },
  {
    id: '#JJK-2026-77194',
    shortId: '#JJK-77194',
    merchant: 'Tenaga Nasional Berhad (TNB)',
    amount: -145.60,
    rail: 'Transfer',
    historyRail: 'Transfer',
    pocket: 'Family & Bills',
    dateGroup: '26 Nov 2026',
    dateLabel: '26 Nov',
    timeLabel: '11:18 AM',
    cycle: 'November 2026',
    icon: 'bolt',
    sourceFifo: 'Family & Bills Pocket (Nov Salary Pool)',
    sourceProRata: 'Family & Bills Pocket (Pro-rata)',
    hop: 'JomPAY / DuitNow · TNB Bill 2201****91',
  },
  {
    id: '#JJK-2026-77140',
    shortId: '#JJK-77140',
    merchant: 'Shell Station USJ 10',
    amount: -32.00,
    rail: 'DuitNow QR',
    historyRail: 'DuitNow QR',
    pocket: 'Petrol & Rider Ops',
    dateGroup: '24 Nov 2026',
    dateLabel: '24 Nov',
    timeLabel: '08:45 AM',
    cycle: 'November 2026',
    icon: 'local_gas_station',
    sourceFifo: 'Petrol & Rider Ops Pocket',
    sourceProRata: 'Petrol & Rider Ops Pocket (Weighted)',
    hop: 'DuitNow QR · RPP-770412 (Settled)',
  },
  // October 2026 billing cycle records
  {
    id: '#JJK-2026-64012',
    shortId: '#JJK-64012',
    merchant: 'Lalamove Rider Settlement',
    amount: 940.00,
    rail: 'Payout',
    historyRail: 'Inflow',
    pocket: 'All',
    dateGroup: '29 Oct 2026',
    dateLabel: '29 Oct',
    timeLabel: '05:22 PM',
    cycle: 'October 2026',
    icon: 'local_shipping',
    sourceFifo: 'External: Lalamove MY (First Hop)',
    sourceProRata: 'External: Lalamove MY (Auto-split)',
    hop: 'DuitNow Transfer · RPP-640122 (Verified)',
  },
  {
    id: '#JJK-2026-63988',
    shortId: '#JJK-63988',
    merchant: 'Mydin USJ Hypermarket',
    amount: -112.40,
    rail: 'DuitNow QR',
    historyRail: 'DuitNow QR',
    pocket: 'Makan & Groceries',
    dateGroup: '27 Oct 2026',
    dateLabel: '27 Oct',
    timeLabel: '07:10 PM',
    cycle: 'October 2026',
    icon: 'shopping_basket',
    sourceFifo: 'Makan & Groceries Pocket',
    sourceProRata: 'Makan & Groceries Pocket (Weighted)',
    hop: 'DuitNow QR · RPP-639881 (Settled)',
  },
];

export const INITIAL_MAP_PINS: MapPinItem[] = [
  {
    id: 'pin-user',
    title: 'Aisyah Live Location (Subang Jaya SS15)',
    shortTitle: 'Your Location (Subang Jaya SS15)',
    labelDesktop: 'You (Subang Jaya)',
    labelMobile: 'You',
    coords: '3.0738° N, 101.5883° E',
    distance: '0.0 km · Active Device GPS',
    shortDistance: '3.0738° N, 101.5883° E · GPS Active',
    ledgerRef: '#GPS-MY-LIVE',
    status: 'Verified Device',
    isUser: true,
    desktopPos: { x: 170, y: 222, textX: 115, textY: 246 },
    mobilePos: { x: 102, y: 135, textX: 58, textY: 152 },
  },
  {
    id: 'pin-kb',
    title: 'Unrecognized ATM Inquiry · Kota Bharu',
    shortTitle: 'Kota Bharu ATM Inquiry',
    labelDesktop: 'Kota Bharu (Alert)',
    labelMobile: 'Kota Bharu',
    coords: '6.1254° N, 102.2381° E',
    distance: '442 km from you · Outside Klang Valley',
    shortDistance: '442 km from your Subang Jaya GPS · Outside Klang Valley',
    ledgerRef: '#JJK-2026-88419',
    status: 'Distance Alert',
    isAlert: true,
    desktopPos: { x: 208, y: 108, textX: 222, textY: 112 },
    mobilePos: { x: 120, y: 66, textX: 130, textY: 68 },
    arcDesktop: 'M170,222 Q215,165 208,108',
    arcMobile: 'M102,135 Q128,98 120,66',
    timeLabel: '442 km away · 5 Dec, 10:02 AM',
  },
  {
    id: 'pin-kl',
    title: 'Restoran Nasi Kandar Pelita, KLCC',
    shortTitle: 'Pelita KLCC (DuitNow QR)',
    labelDesktop: 'Kuala Lumpur',
    labelMobile: 'KL',
    coords: '3.1578° N, 101.7123° E',
    distance: '16.4 km from you · DuitNow QR',
    shortDistance: '16.4 km away · Matched GPS',
    ledgerRef: '#JJK-2026-88354',
    status: 'Matched GPS',
    desktopPos: { x: 195, y: 210, textX: 208, textY: 214 },
    mobilePos: { x: 122, y: 126, textX: 130, textY: 130 },
    arcDesktop: 'M170,222 Q180,200 190,212',
    arcMobile: 'M102,135 Q118,118 122,126',
    timeLabel: '16.4 km away · 4 Dec, 01:20 PM',
  },
  {
    id: 'pin-sa',
    title: '99 Speedmart, Seksyen 7 Shah Alam',
    shortTitle: '99 Speedmart Shah Alam',
    labelDesktop: 'Shah Alam',
    labelMobile: 'Shah Alam',
    coords: '3.0698° N, 101.4893° E',
    distance: '11.2 km from you · DuitNow QR',
    shortDistance: '11.2 km away · Matched GPS',
    ledgerRef: '#JJK-2026-88368',
    status: 'Matched GPS',
    desktopPos: { x: 148, y: 214, textX: 72, textY: 216 },
    arcDesktop: 'M170,222 Q160,210 152,218',
    timeLabel: '11.2 km away · 4 Dec, 05:05 PM',
  },
  {
    id: 'pin-pg',
    title: 'GrabPay Settlement Hub · Penang',
    shortTitle: 'GrabPay Hub · Penang',
    labelDesktop: 'Penang',
    labelMobile: 'Penang',
    coords: '5.4141° N, 100.3288° E',
    distance: '295 km · Online Payout Rail',
    shortDistance: '295 km · Online Payout Rail',
    ledgerRef: '#JJK-2026-88390',
    status: 'Verified Rail',
    desktopPos: { x: 128, y: 128, textX: 68, textY: 128 },
    arcDesktop: 'M170,222 Q125,180 128,128',
  },
  {
    id: 'pin-kch',
    title: 'Family Transfer · Encik Ahmad (Kuching)',
    shortTitle: 'Encik Ahmad (Kuching)',
    labelDesktop: 'Kuching',
    labelMobile: 'Kuching',
    coords: '1.5533° N, 110.3592° E',
    distance: '975 km · Trusted Recipient',
    shortDistance: '975 km · Trusted Recipient',
    ledgerRef: '#JJK-2026-88301',
    status: 'Trusted Contact',
    desktopPos: { x: 480, y: 305, textX: 488, textY: 295 },
    mobilePos: { x: 258, y: 186, textX: 266, textY: 182 },
    arcDesktop: 'M170,222 Q330,225 480,305',
    arcMobile: 'M102,135 Q180,145 258,186',
  },
  {
    id: 'pin-kk',
    title: 'Kota Kinabalu · DuitNow Network Node',
    shortTitle: 'Kota Kinabalu Node',
    labelDesktop: 'Kota Kinabalu',
    labelMobile: 'KK',
    coords: '5.9804° N, 116.0735° E',
    distance: '1,620 km · Network Reference',
    shortDistance: '1,620 km · Network Reference',
    ledgerRef: '#NET-SABAH-01',
    status: 'Network Node',
    desktopPos: { x: 685, y: 155, textX: 615, textY: 138 },
  },
];

export const TRANSLATIONS = {
  en: {
    brandTag: 'Traceable Banking · Malaysia',
    subtitle: 'Every ringgit traced · Aisyah Binti Ahmad',
    mobileSubtitle: 'Aisyah · MYR Traced',
    killswitch: 'Kill-Switch (997)',
    loginTitle: 'Sign in to Jejak',
    loginSubtitle: 'Track every ringgit across your Pockets, DuitNow QR, and linked accounts.',
    loginMobileSubtitle: 'See where every ringgit goes in seconds.',
    phraseLabel: 'Your Security Phrase',
    idLabel: 'Jejak ID or Mobile Number',
    pwLabel: 'Password',
    forgot: 'Forgot password?',
    signInBtn: 'Sign in with SecureApprove',
    signInMobileBtn: 'Sign in',
    biometricBtn: 'Use Passkey / Biometric',
    biometricMobileBtn: 'Sign in with Biometric',
    navMoneyFlow: 'Money Flow',
    navHistory: 'Transaction History',
    navLocation: 'Location Trace',
    navPockets: 'Pockets',
    navOpenFinance: 'Open Finance',
    balanceLabel: 'Total Traceable Balance (Jejak + Linked)',
    balanceMobileLabel: 'Total Traceable Balance',
    quickTraceTitle: 'Where did my money go?',
    flowTitle: 'Money Flow Graph',
    feedTitle: 'Enriched DuitNow Ledger',
    historyTitle: 'Transaction History',
    historyDesc: 'Immutable double-entry ledger · December 2026 Payday Cycle',
    mapTitle: 'Malaysia Geo-Trace Map',
    mapMobileTitle: 'Malaysia Location Trace',
    mapDesc: 'Connected to your live device location to verify DuitNow QR, POS, and ATM terminal hops.',
  },
  bm: {
    brandTag: 'Perbankan Boleh Jejak · Malaysia',
    subtitle: 'Setiap ringgit dijejaki · Aisyah Binti Ahmad',
    mobileSubtitle: 'Aisyah · MYR Dijejaki',
    killswitch: 'Sekat Segera (997)',
    loginTitle: 'Log Masuk ke Jejak',
    loginSubtitle: 'Jejaki setiap ringgit dalam Poket, DuitNow QR, dan akaun terpaut anda.',
    loginMobileSubtitle: 'Lihat ke mana setiap ringgit dibelanjakan dalam beberapa saat.',
    phraseLabel: 'Frasa Keselamatan Anda',
    idLabel: 'ID Jejak atau Nombor Telefon',
    pwLabel: 'Kata Laluan',
    forgot: 'Lupa kata laluan?',
    signInBtn: 'Log Masuk dengan SecureApprove',
    signInMobileBtn: 'Log Masuk',
    biometricBtn: 'Guna Passkey / Biometrik',
    biometricMobileBtn: 'Log Masuk dengan Biometrik',
    navMoneyFlow: 'Aliran Duit',
    navHistory: 'Sejarah Transaksi',
    navLocation: 'Jejak Lokasi',
    navPockets: 'Poket',
    navOpenFinance: 'Kewangan Terbuka',
    balanceLabel: 'Jumlah Baki Dijejaki (Jejak + Pautan)',
    balanceMobileLabel: 'Jumlah Baki Dijejaki',
    quickTraceTitle: 'Ke mana perginya duit saya?',
    flowTitle: 'Graf Aliran Duit',
    feedTitle: 'Lejar DuitNow Diperkaya',
    historyTitle: 'Sejarah Transaksi',
    historyDesc: 'Lejar catatan berganda kekal · Kitaran Gaji Disember 2026',
    mapTitle: 'Peta Jejak Geo Malaysia',
    mapMobileTitle: 'Jejak Lokasi Malaysia',
    mapDesc: 'Disambungkan ke lokasi peranti anda untuk mengesahkan transaksi DuitNow QR, POS, dan ATM.',
  },
};

export function formatRM(value: number, showPlus = false): string {
  const abs = Math.abs(value).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-RM ${abs}`;
  return showPlus ? `+RM ${abs}` : `RM ${abs}`;
}

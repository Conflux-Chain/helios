const uk = {
  translation: {
    // - phishing protection
    phishingReviewAlert: 'Переглянути попередження',
    phishingWarningTitle: 'Підозрілий запит сайту',
    phishingWarningContent:
      'Цей сайт позначено як фішинговий. Продовження може поставити ваші активи під загрозу.',
    phishingRequestWarning:
      'Цей запит може бути небезпечним. Будь ласка, перевірте його.',
    phishingSiteWarning: 'Цей сайт може бути фішинговим.',
    phishingKnownRisk: 'Я розумію ризик',
    phishingContinueAnyway: 'Усе одно продовжити',

    // - portfolio
    portfolioUpdating: 'Оновлення активів',
    portfolioUpdatingAt: 'Оновлення активів, останнє оновлення о {{time}}',
    portfolioUpdateFailed: 'Помилка оновлення',
    portfolioUpdatedAt: 'Оновлено о {{time}}',
    portfolioLastUpdatedAt: 'Останнє оновлення о {{time}}',
    portfolioRetry: 'Повторити',
    // - common
    cancel: 'Відміна',
    simulate: 'Симулювати',
    create: 'Створити',
    next: 'Далі',
    import: 'Імпортувати',
    confirm: 'Підтвердити',
    save: 'Зберегти',
    ok: 'OK',
    sign: 'Підписати',
    switch: 'Перемкнути',
    no: 'Ні',
    yes: 'Так',
    copiedSuccess: 'Скопійовано',
    invalidAddress: 'Please enter valid cfx address or cns',
    invalidHexAddress: 'Please enter valid hex address or ens',
    unChecksumAddress: 'Невірна адреса, переконайтеся, що регістр правильний',
    protocol: 'Протокол',
    viewData: 'Перегляд даних',
    learnMore: 'Дізнатися детальніше',
    optional: 'Додатково',
    back: 'Назад',
    transactionDetails: 'Деталі транзакції',
    functionName: 'Функція',
    hexData: 'Шістнадцятиричні (hex) дані',
    add: 'Додати',
    notFilled: 'Не заповнено',
    unCaughtErrMsg: 'Щось пішло не так',

    // - homepage
    send: 'Відправити',
    history: 'Історія',
    assets: 'Активи',
    crossSpace: 'Cross Space',

    // - homepage / dapp footer
    noConnectedDapp: 'Не підключений до поточного веб-сайту',
    connected: 'Підключено',
    disconnect: 'Відключитися',
    disconnectTitle: 'Відключитися',
    disconnectContent: 'Відключитися від поточного веб-сайту?',

    // - homepage / dapp connect site popup
    connectSite: 'Підключитися до цього веб-сайту?',
    permissionRequest: 'Permission Request',
    allowPermission: 'Allow these permissions for this site?',
    selectNetwork: 'Яку мережу хочете використати?',
    selectAuthorizedAccounts: 'Авторизувати обліковий запис',
    selectAll: 'Вибрати все',
    connect: 'Підключитися',
    chooseNetwork: 'Вибрати мережу',
    viewSelectedAddress: 'View selected account public address',
    viewMultiAddress: 'View selected account‘s multi-chain address',

    // - homepage / authorize single account
    authorizeCurrentAccount: 'Авторизувати {{currentAccount}}',
    needAuthTitle: 'Потрібна авторизація',
    needAuthContent:
      'Цей обліковий запис не авторизований на цьому сайті.<br/>Дозволити використання цього веб-сайту  {{accountName}} ？',

    // - homepage / account management / account list
    myAccounts: 'Мої облікові записи',
    addAccount: 'Додати обліковий запис',
    search: 'Пошук',

    // homepage / account management / create account
    manyAccounts: '{{accountNum}} Облікові записи',
    oneAccount: '1 Обліковий запис',

    newAccount: 'Створити обліковий запис',
    createAccount: 'Створити новий обліковий запис',
    useExistingSeed: 'Використати існуючу секретну фразу',
    faster: 'Швидше',
    useExistingSeedDes:
      'Використайте HD Wallet, не треба знову робити резервну копію.',
    newSeedPhrase: 'Нова секретна фраза',
    newSeedPhraseDes: 'Створіть нову секретну фразу і резервну копію.',
    importExistingAccount: 'Імпорт облікового запису',
    seedPhrase: 'Секретна фраза',
    seedPhraseDes: 'Секретна фраза складається із слів, розділених пробiлами.',
    pKey: 'Приватний ключ',
    pKeysDes: 'Введіть приватний ключ в текстовому вигляді.',
    ledgerDes: 'Використайте свій Ledger гаманець.',

    // homepage / account management / create account / 1. use existing seed phraseу
    accountName: "Ім'я облікового запису",
    selectSeedPhrase: 'Виберіть секретну фразу',

    // homepage / account management / create account / 2. new seed phrase
    seedGroupName: 'Оберить секретну фразу групи',
    invalidWord: 'Невірне слово',
    seedCreateTitle: 'Далі відображатиметься секретна фраза.',
    seedCreateContent:
      'Отримання секретної фрази еквівалентне володінню активами в гаманці.<br/>Якщо секретна фраза загублена, її неможливо відновити, зберігаєте її належним чином.',

    // homepage / account management / create account / 2. new seed phrase / backup seed phrase
    backupSeedTitle: 'Резервна секретна фраза',
    backupSeedContent:
      'Будь ласка, скопіюйте секретну фразу по порядку.<br/>Не передавайте і не зберігайте секретнную фразу в мережі.',
    confirmSeedTitle: 'Перевірити секретну фразу',
    confirmSeedContent:
      'Будь ласка кликніть на секретну фразу, щоб забезпечити правильне резервне копіювання.',
    confirmSeedError: 'Помилка в секретній фразі.',

    // homepage / account management / create account / 3. Import existing account
    seedImport: 'Імпорт секретної фрази',
    seedImportPlaceholder:
      'Секретна фраза складається із слів, розділених пробiлом. Розділяйте кожне введене слово пробiлом.',
    seedPhraseRequired: 'Будь ласка, введіть вашу секретну фразу.',
    duplicateSeedError: 'Ця секретна фраза вже у вашому гаманці.',
    invalidSeed: 'Невірна секретна фраза, перевірте ще раз.',

    // homepage / account management / create account / 4. Import account with private key
    pKeyImport: 'Імпортувати привантый ключ',
    pKeyImportPlaceholder: 'Введіть свій приватний ключ тут.',
    privateKeyRequired: 'Будь ласка, введіть ваш приватний ключ.',
    duplicatePkError: 'Цей приватний ключ вже у вашому гаманці.',
    invalidPrivateKey: 'Невірний приватний ключ, перевірте ще раз.',

    // - Network
    network: 'Мережа',
    mainnet: 'Основна мережа',
    testnet: 'Тестова мережа',
    custom: 'Призначена для користувача мережа',
    switchTestnetDisplay:
      '<Container><SwitchButton>Show/Hide</SwitchButton>test networks</Container>',

    // - add token
    addToken: 'Додати токен',
    searchToken: 'Пошук по імені або адресі',
    searchResults: 'Результати пошуку',
    noResult: 'Немає результату',
    remove: 'Видалити',

    // welcome page
    welcomeToConflux: 'Ласкаво просимо в Conflux Network',

    // - login page
    welcomeBack: 'З поверненням',
    welcome: 'Приєднуйтеся до Світу Web3',
    password: 'Введіть ваш пароль',
    unlock: 'Розблоковувати',
    passwordRulesWarning:
      'Використайте 8 ~ 128 символів з поєднанням букв і цифр.',
    en: 'English',
    zh: '简体中文',
    fr: 'Français (Communauté)',
    ru: 'Pусский (Cообщество)',
    uk: 'Українська (Cпільнота)',

    // - Send Transaction
    // - Send Transaction / send transaction
    sendTransaction: 'Відправити транзакцію',
    toAddressLabel: 'Відправити',
    cnsAddressPlaceholder: 'Address(cfx*:), or Username',
    ensAddressPlaceholder: 'Address (0x...) or ENS Domains',
    cfxAddressPlaceholder: 'Enter an address in Base32 format (cfx*:)',
    ethAddressPlaceholder: 'Enter an address in Hex (0x...)',
    tokenAndAmount: 'Токен і сума',
    available: 'Доступно: ',
    max: 'Все',
    web3Name: 'web3 username',
    alternativeName: 'account name/memo',

    // - Send Transaction / choose token
    chooseToken: 'Виберіть токен',
    tokenList: 'Список токенiв',
    noTxnWarning:
      'Ця адреса НЕ МАЄ історії транзакцій, будь ласка, перевірте ще раз',

    // - Send Transaction / Sign Transaction
    signTransaction: 'Підтвердити транзакцію',
    sendToken: 'Відправити токен',
    toAddress: 'За адресою',
    gasFee: 'Плата за газ',
    gasSponsorship: 'Спонсорська оплата газу',
    lowGasPriceWarning: 'За низької комісії підтвердження може тривати довше.',
    edit: 'Редагувати',
    sponsored: 'Спонсорується',
    partSponsored: 'Частково спонсорується',

    // - Call bundle confirmation
    signBatchTransaction: 'Підписати пакет транзакцій',
    signatureRequest: 'Запит підпису',
    callBundleCallTitle: 'Транзакція {{number}}',
    callBundleInteractingWith: 'Взаємодія з',
    callBundleData: 'Дані',
    callBundleHex: 'Hex',
    callBundleTransactionCount_one: 'Містить {{count}} транзакцію',
    callBundleTransactionCount_few: 'Містить {{count}} транзакції',
    callBundleTransactionCount_many: 'Містить {{count}} транзакцій',
    callBundleTransactionCount_other: 'Містить {{count}} транзакції',
    callBundleAtomicExecution: 'Атомарне виконання',
    callBundleAtomicExecutionDescription:
      'Усі операції в цьому пакеті виконуються разом. Якщо будь-яка операція завершується помилкою, зміни всіх операцій скасовуються.',

    // - Send Transaction / Error or Warning
    error: 'Error',
    warning: 'Warning',

    // - Send Transaction / Sign Transaction / 1. Edit gas fee
    editGasFee: 'Edit Gas Fee',
    low: 'Low',
    medium: 'Market',
    high: 'Aggressive',
    suggested: 'Suggested',
    advanced: 'Advanced',
    gasCost: 'Est. Gas Cost',
    gasOption: 'Gas Option',
    gasFeeDetail: 'Gas Fee Detail',
    maxFeePerGas: 'Max Fee Per Gas',
    maxPriorityFeePerGas: 'Max Priority Fee Per Gas',
    maxFee: 'Max Fee',
    baseFee: 'Base Fee',
    priorityFee: 'Priority Fee',
    current: 'Current: ',
    twelveHour: '12hr: ',
    gasPrice: 'Вартість газу',
    gasLimit: 'Ліміт газу',
    storageFee: 'Вартість зберігання',
    storageLimit: 'Ліміт зберігання',
    totalFee: 'Підсумкова вартість',
    customNonce: 'Номер користувача (Nonce)',
    gasPriceErr: 'Мінімальна ціна на газ складає {{amount}} {{unit}}',
    maxFeePerGasLowErr:
      'Максимальна ціна за одиницю газу має бути більшою за 0 {{unit}}',
    maxPriorityFeePerGasLowErr:
      'The minimum typed value is {{amount}} {{unit}}',
    maxPriorityFeePerGasHighErr: 'Typed value <= "Max Fee Per Gas" is required',
    gasLimitMinErr: 'Ліміт газу має бути не менше {{gasUsed}}',
    gasLimitMaxErr: 'Ліміт газу має бути не більший {{gasMax}}',
    nonceErr: 'Nonce >= 0 is required',

    // - Send Transaction / Sign Transaction / 2. transaction result
    transactionSubmit: 'Транзакція відправлена',
    viewOnScan: 'Проглянути тразакцию в ConfluxScan',

    // - Send Transaction / Sign Transaction / 3. token approve - confirm transaction
    approveToken: 'Підтвердження токена',
    approveTo: 'Підтвердити по',
    spendingCap: 'Ліміт витрат',
    spender: 'Спендер',
    contract: 'Контракт',
    allowLimit: 'Дозволити обмеження',
    action: 'Дія',
    balance: 'Баланс',
    createContract: 'Розгорнути контракт',
    currentAccount: 'Мій обліковий запис',
    interactingWith: 'Взаємодія з',

    // - Send Transaction / Sign Transaction / 3. token approve -  edit approve limit permissions
    editPermission: 'Дозвіл на редагування',
    spendLimitPermission: 'Дозвіл на ліміт витрат',

    // approve allowance
    allowSpendDes:
      'Дозволити {{dapp}} виводити і оплачувати до наступної суми:',
    proposedApprovalLimit: 'Пропонований ліміт схвалення',
    proposedApprovalLimitDes: 'Запит ліміту витрат по {{dapp}}',
    customSpendLimit: ' Ліміт витрат користувача',
    customSpendLimitDes: 'Введіть максимальний ліміт витрат',
    customLimitErr: 'Ліміт має бути більший 0  {{unit}}',

    // - Send Transaction / - history
    activity: 'Активність',
    failed: 'Не вдалося',
    executed: 'Виконано',
    pending: 'В очікуванні',
    sending: 'Відправка',
    contractCreation: 'Розгортання контракту',
    contractInteraction: 'Взаємодія за контрактом',
    unknown: 'Невідомо',
    receive: 'Receive',

    // - Send Transaction / - speedup and cancel tx
    cancelTransaction: 'Відміна транзакції',
    speedUp: 'Speed Up',
    suggestedGasPrice: 'Пропонована ціна на газ',
    inputGasPrice: 'Початкова ціна на газ',
    spend: 'Провести',
    cancelTxDes:
      'Відправка цієї заявки не гарантує, що ваша первинна транзакція буде скасована. Якщо процедура відміни буде успішною, з вас буде стягнута плата за газ, вказана вище.',
    speedupTxDes:
      'Відправка цієї заявки не гарантує, що ваша первинна транзакція буде прискорена. Якщо процедура виявиться успішною, з вас буде утримана плата за газ, вказана вище.',
    speedupTransaction: 'Прискорити транзакцію',
    submit: 'Підтвердити',
    customGasPrice: 'Користувальницька ціна на газ',
    executedTx: 'Транзакція виконана або завершена. Ніяких дій не потрібно.',
    amount: 'Amount',
    hash: 'Hash',
    nonce: 'Nonce',
    fromAddress: 'From Address',
    expeditedCancellation: 'Expedited Cancellation',

    // - request signature - 1. Sign Text
    signText: 'Підписати текст',
    signThisText: 'Підписати цей текст?',
    disableUnsupportedSign: 'апаратний гаманець ще не підтримується',

    // - request signature - 2. Sign Message
    signThisMessage: 'Підписати це повідомлення?',
    signWithEthereumTitle: 'Запит на вхід',
    signWithEthereum:
      'Сайт просить вас підписатися, щоб підтвердити володіння цим акаунтом.',
    signTypeMessage: 'Підписати написане повідомлення',
    message: 'Повідомлення',
    typedDataReview: 'Перевірте цей запит на підпис:',
    typedDataRequestFrom: 'Запит від',
    typedDataInteractWith: 'Взаємодія з',
    typedDataInteractWithTooltip:
      'Це контракт, з яким ви взаємодієте. Захистіть себе від шахраїв, перевіривши дані.',
    permitSignatureAuthorization: 'Авторизація підпису',
    permitSpendingCap: 'Ліміт витрат',
    permitSpender: 'Спендер',
    permitTooltipTitle: 'Що таке Permit',
    permitTooltipDescription:
      'Авторизація у вигляді позамережевого підпису. Після підписання спендер може використовувати ваші токени в межах ліміту до завершення терміну дії — без попередньої транзакції approve та комісії за газ.',
    permitSpenderTooltip:
      'Контракт або адреса, яким дозволено переміщувати токени з вашого гаманця. Після підтвердження вони можуть використовувати ваші токени в межах ліміту витрат. Це не передає право власності, але зловмисний спендер може вивести дозволені токени — перевірте адресу перед підтвердженням.',
    unlimited: 'Без обмежень',
    primaryType: 'Основний тип',
    showMore: 'Більше',
    myAccount: 'Мій акаунт',
    siweReviewAlert: 'Перегляд попередження',
    siweWarningUrlTitle: 'Підозрілий запит на вхід',
    siweWarningUrl:
      'Сайт, що надсилає запит, не є сайтом, на який ви входите. Це може бути спробою викрасти ваші облікові дані.',
    siweWarningKnownRisk: 'Я усвідомлюю ризик і хочу продовжити.',
    siweWarningAccountTitle: 'Неправильний обліковий запис',
    siweWarningAccount:
      'Сайт просить вас увійти, використовуючи інший обліковий запис.',
    siweAlert:
      'Вхід може представляти потенційні ризики. Будь ласка, перевірте.',
    siweModalConfirmBtn: 'Зрозуміло',

    // add SIWE key translations
    siweKeyMessage: 'Повідомлення',
    siweKeyUri: 'URL',
    siweKeyNetwork: 'Мережа',
    siweKeyAddress: 'Акаунт',
    siweKeyVersion: 'Версія',
    siweKeyChainId: 'ID мережі',
    siweKeyNonce: 'Номер транзакції',
    siweKeyIssuedAt: 'Видано',
    siweKeyResources: 'Ресурси',
    siweDomain: 'Домен',
    // - add network
    addNetwork: 'Додати мережу',
    allowAddNetwork: 'Дозволити цьому сайту додати мережу?',
    warningAddNetwork:
      'Ви довіряєте цьому сайту? Fluent Wallet не перевіряє призначені для користувача мережі.',
    networkName: "Ім'я мережі",
    networkUrl: 'URL мережі',
    chainId: 'Chain ID',
    currencySymbol: 'Символ валюти (Опцiонально)',
    blockExplorerUrl: 'Блокувати URL- адресу провідника (Опцiонально)',

    // - add suggested token
    addSuggestedToken: 'Додати запропонований токен',
    confirmAddSuggestedToken: 'Ви хочете додати цей токен?',

    // - Switch Network
    switchNetwork: 'Змінити мережу',
    allowSwitchNetwork: 'Дозволити цьому сайту змінити мережу?',
    warningSwitchNetwork:
      'В результаті вибрана мережа в Fluent Wallet буде замінена на раніше додану мережу',

    // - set password page
    setPWD: 'Встановіть пароль',
    enterPWD: 'Введіть пароль',
    enterPWDAgain: 'Введіть пароль ще раз',
    rememberPWD:
      "Цей пароль не може бути відновлений, будь ласка, запам'ятаєте його.",
    invalidPassword: 'Невірний пароль',
    invalidConfirmPassword: 'Пiдтвердженний пароль не відповідає.',
    // - welcome page
    hello: 'Привіт',

    // - migration
    migration: 'Перехід в один клiк',

    // account management
    accountManagement: 'Управління обліковим записом',
    lock: 'Блокування',
    enterPassword: 'Введіть пароль, щоб продовжити',
    viewSeed: 'Показати секретну фразу',
    hide: 'Приховати',
    delete: 'Видалити',
    groupDeleteWarning: 'Неможливо видалити поточну групу облікових записів.',
    accountDeleteWarning: 'Неможливо видалити поточний аккаунт.',
    accountHideWarning: 'Неможливо приховати поточний аккаунт.',
    lastAccountHideWarning: 'Keep at least one account in this group.',
    ledgerTips: 'Цей акаунт(и) можна використовувати тільки в {{network}}.',

    // Network Management
    networkManagement: 'Управління мережею',
    newRpcUrl: 'RPC URL',
    networkType: 'Тип мережі',
    wrongRpcUrl: 'Не вдалося отримати Сhain ID. Ваш URL RPC коректний?',
    networkDeleteWarning: 'Неможливо видалити поточну мережу.',
    duplicateNetworkEndpoint: 'Дублікат кінцевої точки мережі.',
    urlWarning: 'URL- адреси вимагають відповідної приставки HTTP/HTTPS.',
    invalidRpcUrl: 'Невірний URL RPC',
    resetDefaultRpcUrl: 'Restore defaults',

    // Advanced Settings
    AdvancedSettings: 'Розширені налаштування',
    priorityConnection: 'Пріоритет підключення',
    priorityConnectionDes:
      'Fluent Wallet буде першою альтернативою при підключенні до будь-якому dApp в мережах EVM.',
    showTestnet: 'Показати тестову мережу',
    showTestnetDes:
      'Виберіть цей параметр, щоб показати тестові мережі в списку мереж.',
    enableSimulate: 'Симуляція eSpace',
    enableSimulateDes:
      'Після ввімкнення цього налаштування на сторінках підписання транзакцій Conflux eSpace з’явиться кнопка «Симулювати», яка дає змогу переглядати повернені значення, трасування транзакцій і журнали. Доступно лише в мережі eSpace; Core Space та Ethereum не підтримуються.',
    eip7702Upgrade: 'Оновлення EIP-7702',
    eip7702UpgradeIntro:
      'Після оновлення до EIP-7702 ваш обліковий запис отримає додаткові <Highlight>розумні можливості</Highlight>:',
    eip7702FlexibleGasTitle: 'Гнучка оплата газу',
    eip7702FlexibleGasDesc:
      'Сплачуйте комісію за газ нативним токеном або коштом доступного спонсорства.',
    eip7702BatchTransactionsTitle: 'Об’єднання кількох транзакцій',
    eip7702BatchTransactionsDesc:
      'Заощаджуйте більше газу завдяки пакетним транзакціям.',
    eip7702DappSupportTitle: 'Розширена підтримка dApp',
    eip7702DappSupportDesc:
      'Відкрийте доступ до розумніших операцій завдяки EIP-7702.',
    eip7702SupportedNetwork: 'Підтримувані мережі',
    eip7702SwitchRequiredTitle: 'Потрібна зміна прив’язки',
    eip7702SwitchRequiredDesc:
      'Цей обліковий запис наразі прив’язаний до стороннього контракту. Перейдіть на Fluent Wallet для кращого досвіду.',
    eip7702SponsoredUpgradeTitle: 'Увімкнути оновлення EIP-7702',
    eip7702SponsoredUpgradeDesc:
      'Після оновлення ваш обліковий запис отримає такі інтелектуальні функції.',
    eip7702SponsoredDescription:
      'Ця транзакція підходить для спонсорування комісії за газ. Після оновлення ваш обліковий запис отримає такі інтелектуальні функції. Ви можете відкликати цей дозвіл у будь-який час у налаштуваннях.',
    eip7702SponsoredBenefitsTitle: 'Отримайте більше переваг',
    eip7702SponsoredGasFreeDapps:
      'Транзакції без комісії за газ у підтримуваних dApp',
    eip7702SponsoredFlexibleGas: 'Гнучка оплата газу',
    eip7702SponsoredBatchTransactions: 'Об’єднання кількох транзакцій',
    eip7702SponsoredUpgradeConfirm: 'Увімкнути й продовжити',
    eip7702SponsoredSwitchTitle: 'Перейти на сервіс EIP-7702',
    eip7702SponsoredSwitchConfirm: 'Перейти та продовжити',
    eip7702SwitchInfoTitle: 'Перейти на сервіс EIP-7702',
    eip7702SwitchInfoDesc:
      'Цей обліковий запис наразі прив’язаний до стороннього контракту. Перейдіть на Fluent Wallet для кращого досвіду.',
    eip7702SwitchInfoBenefitsTitle: 'Отримайте більше можливостей',
    eip7702SwitchInfoConfirm: 'Перейти та продовжити',
    eip7702Delegation: 'Делегування EIP-7702',
    tx7702Delegation: 'Делегування 7702',
    eip7702Switch: 'Перемикання EIP-7702',
    eip7702Revoke: 'Відкликання EIP-7702',
    delegateTo: 'Делегувати на',
    bind: 'Прив’язати',
    enable: 'Увімкнути',
    revoke: 'Відкликати',
    openSidePanel: 'Відкрити в бічній панелі',
    closeSidePanel: 'Відкрити у спливаючому вікні',

    // About
    about: 'Про проект',
    website: 'Веб-сайт',
    feedback: "Зворотний зв'язок",
    docs: 'Документи',
    version: 'Версія',

    // Authorized Website
    authorizedWebsite: 'Авторизовані веб-сайти',
    noAuthorizedWebsite: 'Веб-сайт не авторизований',

    // Developer Mode
    developerMode: 'Режим розробника',
    compatibilityMode: 'Режим сумісності',
    compatibilityDes:
      'Fluent Wallet з часом припинить підтримувати API ConfluxPortal. Вимкніть цей режим, щоб зробити Fluent Wallet несумісним з API ConfluxPortal. Тільки для розробників в цілях тестування.',

    // backup
    backupIdentity: 'Резервна секретна фраза',
    backupSeedDes:
      'Будь ласка, створіть резервну копію секретної фрази у вiрному порядку. Не діліться і не зберiгайте в мережі.',
    backupPk: 'Резервний обліковий запис',
    backupPkDes:
      'Це ваш приватний ключ. Його отримання означає право власності на усі активи. Будь ласка, зберігаєте його у безпеці. Після втрати його неможливо відновити.',
    confluxPathStandard: 'Conflux Core Wallet',
    confluxPathStandardDes: "Генерується за стандартом шляху Conflux 'm/503'",
    ethereumPathStandard: 'Ethereum Wallet',
    ethereumPathStandardDes: "Generated by Ethereum path standard 'm/60'",

    transferAmountExceedsAllowance: 'Сума переказу перевищує допустимий розмір',
    balanceIsNotEnough: 'Недостатній баланс',
    gasFeeIsNotEnough: 'Недостатня ціна за газ',
    contractError: 'Помилка в контракті: ',
    invalidPasswordFromRpc: 'Невірний пароль',
    changeNetworkError: 'Помилка зміни мережі',

    // hardware guard
    connectHardwareWallet: 'Підключити апаратний гаманець',
    supportLedger: 'Ledger тепер підтримується.',
    ledgerGuardDes: 'Як створити гаманець Conflux Core в Ledger?',
    followConnectLedgerSteps: 'Для підключення Ledger виконаєте наступні дії.',
    steps: 'Шаги {{number}}',
    pluginHardwareWallet:
      "Підключіть апаратний гаманець до комп'ютера через порт USB.",
    selectLedgerApp: 'Select and open {{appName}} App.',
    hardwareAccountTips: 'Added account(s) is available on {{chain}}',
    ready: 'Готово',
    specifiedConnectedChain:
      '<Container><Content>Connect Ledger on</Content><CurrentNetworkDisplay/></Container>',

    // connect hardware wallet
    searchHwWallet: 'Пошук гаманця',
    connectLedgerTips:
      'Підключіть свій Ledger, переконайтеся, що він розблокований, і що у браузері встановлені дозволи.',
    connectLedger: 'Підключіть ваш Ledger',
    connectLedgerDes: "Натисніть на кнопку нижче для авторизації з'єднання.",
    waitForPermission: 'Очікування дозволу',
    connectFailed: "Не вдалося встановити з'єднання",
    retry: 'Повторити',
    openLedgerApp: 'Відкрити додаток для {{appName}}',
    openLedgerAppDes:
      'Виберіть і відкрийте додаток для {{appName}} у вашому пристрої Ledger.',
    chooseAddress: 'Виберіть адресу',
    hdPath: 'Шлях HD',
    chooseHwAddress: 'Виберіть адресу, яку ви хочете імпортувати :',
    capNext: 'Далі',
    capPrev: 'Назад',
    adding: 'Додавання',
    keepHwConnected: "Будь ласка, підтримуйте з'єднання з Ledger.",
    accountAdded: 'Обліковий запис доданий',
    importedHwAccount:
      'Тепер ви можете отримати доступ до свого гаманця Ledger з Fluent Wallet. Будь ласка, поверніться до розширення.',
    done: 'Виконано',
    refreshLater: 'Будь ласка, спробуйте ще раз пізніше',
    hardwareWallet: 'Апаратний гаманець',
    pKeyGroupName: "Ім'я облікового запису",

    // confirm hw Modal
    waitingForSign: 'Очікування входу',
    rejected: 'Відхилено',
    waitingContent: 'Будь ласка, підтвердіть цю операцію у вашому Ledger',
    rejectedContent: 'Транзакція була відхилена.',
    copyError: 'Копіювати код помилки',
    gasSponsorshipRefreshRequiredTitle: 'Спонсорська оплата газу недійсна',
    gasSponsorshipRefreshRequiredContent:
      'Спонсорська оплата газу для цієї транзакції більше недійсна. Надішліть транзакцію повторно.',
    // conflux confirm tx error
    txPoolFull: 'Пул транзакцій заповнений',
    nodeInCatchUpMode: 'Вузол в режимі сихронизации',
    canNotRecoverPubKey: 'Неможливо відновити відкритий ключ',
    rlpIncorrectListLen: 'Невiрна інформація про розмір списку RLP',
    chainIdMismatch: 'Chain ID не співпадає',
    zeroGasPrice: 'Ціна на газ не може дорівнювати 0',
    tooDistantFuture: 'Номер (Nonce) занадто великий',
    duplicateTx: 'Повторна транзакція',
    epochHeightOutOfBound: 'Висота епохи за межами меж',
    gasExceedsLimit: 'Газ перевищує допустиму межу',
    tooStaleNonce: 'Занадто застарілий номер (Nonce)',
    replacedWithHigherGasPriceTx: 'Повторна транзакція',
    gasPriceTooLow: 'Gas price too low',
    wrongAddressType: 'Wrong address type',
    notEnoughBaseGas: 'Not enough base gas',
    unknownError: 'Невідома помилка',

    // ethereum confirm tx error
    replaceUnderpriced: 'Занадто низька ціна на газ',
    gasTooLow: 'Занадто низька ціна на газ',
    gasLimitReached: 'Досягнута межа газу',
    oversizedData: 'Дані занадто великі',
    nonceTooHigh: 'Номер (Nonce) занадто великий',
    nonceMax: 'Номер (Nonce) занадто великий',
    insufficientFunds: 'Недостатньо коштiв',
    intrinsicGas: 'Внутрішній газ занадто низький',
    txTypeNotSupported: 'Непідтримуваний тип транзакції',
    feeCapVeryHigh: 'Занадто висока ціна газу',
    feeCapTooLow: 'Занадто низька ціна газу',
    tipAboveFeeCap: 'Помилка пріоритетної плати',
    tipVeryHigh: 'Помилка пріоритетної плати',

    // confirm hw alert
    ledgerIsNotConnected: 'Ledger не підключений',
    openExpandView: 'Відкрийте розширення Fluent Wallet для підключення',
    hwOpenApp:
      'Перш ніж продовжити, переконаєтеся, що додаток для {{appName}} відкрито.',

    // error page
    errorTile: 'Помилка',
    errorDes: 'Упс! Щось пішло не так',
    routeError: 'Вибачте! Сторінка, яку ви шукаєте, не існує.',
    errorCode: 'Код помилки',
    feedBackCode: "Скопіювати код і надати зворотний зв'язок",
    fullNodeError: 'Неможливо підключитися до вузла RPC.',
    close: 'Закрити',
    reload: 'Перезавантажити',

    // address book & contacts
    addressBook: 'Address Book',
    contacts: 'Contacts',
    recent: 'Recent',
    account: 'Account',
    searchAddressNickname: 'Search address or nickname',
    addedContactWarning: 'This address has already been added!',
    deleteContactTitle: 'Confirm delete this contact',
    deleteContactContent: 'Do you want to delete this contact?',
    name: 'Name',
    address: 'Address',

    // address status tooltip
    tokenNotableTitle: 'Токен, що становить суспільний інтерес',
    tokenNotableDesc:
      'За оцінкою ConfluxScan, цей токен становить суспільний інтерес.',
    tokenVerifiedTitle: 'Верифікований токен',
    tokenVerifiedDesc:
      'Адреса контракту цього токена пройшла верифікацію на ConfluxScan.',
    tokenUnverifiedTitle: 'Неверифікований токен',
    tokenUnverifiedDesc:
      'Контракт цього токена не пройшов верифікацію на ConfluxScan. Будь ласка, самостійно оцініть ризики.',
    contractNotableTitle: 'Контракт, що становить суспільний інтерес',
    contractNotableDesc:
      'За оцінкою ConfluxScan, цей контракт становить суспільний інтерес.',
    contractVerifiedTitle: 'Верифікований контракт',
    contractVerifiedDesc: 'Цей контракт пройшов верифікацію на ConfluxScan.',
    contractUnverifiedTitle: 'Неверифікований контракт',
    contractUnverifiedDesc:
      'Цей контракт не пройшов верифікацію на ConfluxScan. Будь ласка, самостійно оцініть ризики перед підтвердженням.',

    // estimate changes
    estimateChanges: 'Очікувані зміни',
    estimateChangesTooltip:
      'Очікувані зміни показують, як можуть змінитися ваші активи, якщо ви підтвердите цю транзакцію. Це лише прогноз, а не гарантія.',
    unableEstimateChanges:
      'Не вдалося оцінити зміни активів. Перевірте деталі транзакції перед підтвердженням.',
    youSend: 'Ви надсилаєте',
    youReceive: 'Ви отримуєте',
    youMaximumSend: 'Максимум до надсилання',
    youMinimumReceive: 'Мінімум до отримання',
    swapDetails: 'Деталі обміну',
    swapDetailsTooltip:
      'Суми й ліміти взято з параметрів запиту на обмін без урахування результатів симуляції. Фактично витрачені й отримані суми можуть відрізнятися.',
  },
}

export default uk

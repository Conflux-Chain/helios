const ru = {
  translation: {
    // - phishing protection
    phishingReviewAlert: 'Просмотреть предупреждение',
    phishingWarningTitle: 'Подозрительный запрос сайта',
    phishingWarningContent:
      'Этот сайт отмечен как фишинговый. Продолжение может поставить ваши активы под угрозу.',
    phishingRequestWarning:
      'Этот запрос может быть опасен. Пожалуйста, проверьте его.',
    phishingSiteWarning: 'Этот сайт может быть фишинговым.',
    phishingKnownRisk: 'Я понимаю риск',
    phishingContinueAnyway: 'Всё равно продолжить',

    // - portfolio
    portfolioUpdating: 'Обновление активов',
    portfolioUpdatingAt: 'Обновление активов, последнее обновление в {{time}}',
    portfolioUpdateFailed: 'Ошибка обновления',
    portfolioUpdatedAt: 'Обновлено в {{time}}',
    portfolioLastUpdatedAt: 'Последнее обновление в {{time}}',
    portfolioRetry: 'Повторить',
    // - common
    cancel: 'Отмена',
    simulate: 'Симулировать',
    create: 'Создать',
    next: 'Далее',
    import: 'Импортировать',
    confirm: 'Подтвердить',
    save: 'Сохранить',
    ok: 'OK',
    sign: 'Подписать',
    switch: 'Переключить',
    no: 'Нет',
    yes: 'Да',
    copiedSuccess: 'Скопировано',
    invalidAddress: 'Please enter valid cfx address or cns',
    invalidHexAddress: 'Please enter valid hex address or ens',
    unChecksumAddress: 'Неверный адрес, убедитесь, что регистр правильный',
    protocol: 'Протокол',
    viewData: 'Просмотр данных',
    learnMore: 'Узнать подробнее',
    optional: 'Дополнительно',
    back: 'Назад',
    transactionDetails: 'Детали транзакции',
    functionName: 'Функция',
    hexData: 'Шестнадцатеричные (hex) данные',
    add: 'Добавить',
    notFilled: 'Не заполнено',
    unCaughtErrMsg: 'Что-то пошло не так',

    // - homepage
    send: 'Отправить',
    history: 'История',
    assets: 'Активы',
    crossSpace: 'Cross Space',

    // - homepage / dapp footer
    noConnectedDapp: 'Не подключен к текущему веб-сайту',
    connected: 'Подключно',
    disconnect: 'Отключиться',
    disconnectTitle: 'Отключиться',
    disconnectContent: 'Отключиться от текущего веб-сайта?',

    // - homepage / dapp connect site popup
    connectSite: 'Подключиться к этому веб-сайту?',
    permissionRequest: 'Permission Request',
    allowPermission: 'Allow these permissions for this site?',
    selectNetwork: 'Какую сеть хотите использовать?',
    selectAuthorizedAccounts: 'Авторизовать учетную запись',
    selectAll: 'Выбрать все',
    connect: 'Подключиться',
    chooseNetwork: 'Выбрать сеть',
    viewSelectedAddress: 'View selected account public address',
    viewMultiAddress: 'View selected account‘s multi-chain address',

    // - homepage / authorize single account
    authorizeCurrentAccount: 'Авторизировать {{currentAccount}}',
    needAuthTitle: 'Нужна авторизация',
    needAuthContent:
      'Эта учетная запись не авторизована на этом сайте.<br/>Разрешить использование этого веб-сайта {{accountName}} ？',

    // - homepage / account management / account list
    myAccounts: 'Мои учетные записи',
    addAccount: 'Добавить учетную запись',
    search: 'Поиск',

    // homepage / account management / create account
    manyAccounts: '{{accountNum}} Учетные записи',
    oneAccount: '1 Учетная запись',

    newAccount: 'Создать учетную запись',
    createAccount: 'Создать новую учетную запись',
    useExistingSeed: 'Использовать существующую секретную фразу',
    faster: 'Быстрее',
    useExistingSeedDes:
      'Используйте HD Wallet, не нужно снова делать резервную копию.',
    newSeedPhrase: 'Новая секретная фраза',
    newSeedPhraseDes: 'Создайте новую секретную фразу и резервную копию.',
    importExistingAccount: 'Импорт учетной записи',
    seedPhrase: 'Секретная фраза',
    seedPhraseDes: 'Секретная фраза состоит из слов, разделенных пробелами.',
    pKey: 'Приватный ключ',
    pKeysDes: 'Введите приватный ключ в текстовом виде.',
    ledgerDes: 'Используйте свой Ledger кошелек.',

    // homepage / account management / create account / 1. use existing seed phraseу
    accountName: 'Имя учетной записи',
    selectSeedPhrase: 'Выберите секретную фразу',

    // homepage / account management / create account / 2. new seed phrase
    seedGroupName: 'Секретная фраза Имя группы',
    invalidWord: 'Неверное слово',
    seedCreateTitle: 'Далее будет отображаться секретная фраза.',
    seedCreateContent:
      'Получение секретной фразы эквивалентно владению активами в кошельке.<br/>Если секретная фраза утеряна, ее невозможно восстановить, храните ее должным образом.',

    // homepage / account management / create account / 2. new seed phrase / backup seed phrase
    backupSeedTitle: 'Резервная секретная фраза',
    backupSeedContent:
      'Пожалуйста, скопируйте секретную фразу по порядку.<br/>Не передавайте и не храните секретнную фразу в сети.',
    confirmSeedTitle: 'Проверить секретную фразу',
    confirmSeedContent:
      'Пожалуйста кликните на секретную фразу, чтобы обеспечить правильное резервное копирование.',
    confirmSeedError: 'Ошибка в секретной фразе.',

    // homepage / account management / create account / 3. Import existing account
    seedImport: 'Импорт секретной фразы',
    seedImportPlaceholder:
      'Секретная фраза состоит из слов, разделенных пробелами. Разделяйте каждое введенное слово пробелом.',
    seedPhraseRequired: 'Пожалуйста, введите вашу секретную фразу.',
    duplicateSeedError: 'Эта секретная фраза уже в вашем кошельке.',
    invalidSeed: 'Неверная секретная фраза, проверьте еще раз.',

    // homepage / account management / create account / 4. Import account with private key
    pKeyImport: 'Импортировать привантый ключ',
    pKeyImportPlaceholder: 'Введите свой приватный ключ здесь.',
    privateKeyRequired: 'Пожалуйста, введите ваш приватный ключ.',
    duplicatePkError: 'Этот приватный ключ уже в вашем кошельке.',
    invalidPrivateKey: 'Неверный приватный ключ, проверьте еще раз.',

    // - Network
    network: 'Сеть',
    mainnet: 'Основная сеть',
    testnet: 'Тестовая сеть',
    custom: 'Пользовательская сеть',
    switchTestnetDisplay:
      '<Container><SwitchButton>Show/Hide</SwitchButton>test networks</Container>',

    // - add token
    addToken: 'Добавить токен',
    searchToken: 'Поиск по имени или адресу',
    searchResults: 'Результаты поиска',
    noResult: 'Нет результата',
    remove: 'Удалить',

    // welcome page
    welcomeToConflux: 'Добро пожаловать в Conflux Network',

    // - login page
    welcomeBack: 'С возвращением',
    welcome: 'Присоединяйтесь к Миру Web3',
    password: 'Введите ваш пароль',
    unlock: 'Разблокировать',
    passwordRulesWarning:
      'Используйте 8 ~ 128 символов с сочетанием букв и цифр.',
    en: 'English',
    zh: '简体中文',
    fr: 'Français (Communauté)',
    ru: 'Pусский (Cообщество)',
    uk: 'Українська (Cпільнота)',

    // - Send Transaction
    // - Send Transaction / send transaction
    sendTransaction: 'Отправить транзакцию',
    toAddressLabel: 'Отправить',
    cnsAddressPlaceholder: 'Address(cfx*:), or Username',
    ensAddressPlaceholder: 'Address (0x...) or ENS Domains',
    cfxAddressPlaceholder: 'Enter an address in Base32 format (cfx*:)',
    ethAddressPlaceholder: 'Enter an address in Hex (0x...)',
    tokenAndAmount: 'Токен и сумма',
    available: 'Доступно: ',
    max: 'Все',
    web3Name: 'web3 username',
    alternativeName: 'account name/memo',

    // - Send Transaction / choose token
    chooseToken: 'Выберите токен',
    tokenList: 'Список токенов',
    noTxnWarning:
      'Этот адрес НЕ ИМЕЕТ истории транзакций, пожалуйста, проверьте еще раз',

    // - Send Transaction / Sign Transaction
    signTransaction: 'Подтвердить транзакцию',
    sendToken: 'Отправить токен',
    toAddress: 'По адресу',
    gasFee: 'Плата за газ',
    gasSponsorship: 'Спонсирование газа',
    lowGasPriceWarning:
      'При низкой комиссии подтверждение может занять больше времени.',
    edit: 'Редактировать',
    sponsored: 'Спонсируется',
    partSponsored: 'Частично спонсируется',

    // - Call bundle confirmation
    signBatchTransaction: 'Подписать пакет транзакций',
    signatureRequest: 'Запрос подписи',
    callBundleCallTitle: 'Транзакция {{number}}',
    callBundleInteractingWith: 'Взаимодействие с',
    callBundleData: 'Данные',
    callBundleHex: 'Hex',
    callBundleTransactionCount_one: 'Включает {{count}} транзакцию',
    callBundleTransactionCount_few: 'Включает {{count}} транзакции',
    callBundleTransactionCount_many: 'Включает {{count}} транзакций',
    callBundleTransactionCount_other: 'Включает {{count}} транзакции',
    callBundleAtomicExecution: 'Атомарное выполнение',
    callBundleAtomicExecutionDescription:
      'Все операции в этом пакете выполняются вместе. Если одна из операций завершается ошибкой, изменения всех операций отменяются.',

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
    gasPrice: 'Стоимость газа',
    gasLimit: 'Лимит газа',
    storageFee: 'Стоимость хранения',
    storageLimit: 'Лимит хранения',
    totalFee: 'Итоговая стоимость',
    customNonce: 'Пользовательский номер (Nonce)',
    gasPriceErr: 'Минимальная цена на газ составляет {{amount}} {{unit}}',
    maxFeePerGasLowErr:
      'Максимальная цена за единицу газа должна быть больше 0 {{unit}}',
    maxPriorityFeePerGasLowErr:
      'The minimum typed value is {{amount}} {{unit}}',
    maxPriorityFeePerGasHighErr: 'Typed value <= "Max Fee Per Gas" is required',
    gasLimitMinErr: 'Лимит газа должен быть не менее {{gasUsed}}',
    gasLimitMaxErr: 'Лимит газа должен быть не более {{gasMax}}',
    nonceErr: 'Nonce >= 0 is required',

    // - Send Transaction / Sign Transaction / 2. transaction result
    transactionSubmit: 'Транзакция отправлена',
    viewOnScan: 'Просмотреть тразакцию в ConfluxScan',

    // - Send Transaction / Sign Transaction / 3. token approve - confirm transaction
    approveToken: 'Подтверждение токена',
    approveTo: 'Подтвердить по',
    spendingCap: 'Лимит расходов',
    spender: 'Спендер',
    contract: 'Контракт',
    allowLimit: 'Разрешить ограничение',
    action: 'Действие',
    balance: 'Баланс',
    createContract: 'Развернуть контракт',
    currentAccount: 'Мой аккаунт',
    interactingWith: 'Взаимодействие с',

    // - Send Transaction / Sign Transaction / 3. token approve -  edit approve limit permissions
    editPermission: 'Разрешение на редактирование',
    spendLimitPermission: 'Разрешение на лимит расходов',

    // approve allowance
    allowSpendDes:
      'Разрешить {{dapp}} выводить и оплачивать до следующей суммы:',
    proposedApprovalLimit: 'Предлагаемый лимит одобрения',
    proposedApprovalLimitDes: 'Запрос лимита расходов по {{dapp}}',
    customSpendLimit: 'Пользовательский лимит расходов',
    customSpendLimitDes: 'Введите максимальный лимит расходов',
    customLimitErr: 'Лимит должен быть больше 0  {{unit}}',

    // - Send Transaction / - history
    activity: 'Активность',
    failed: 'Не удалось',
    executed: 'Выполнено',
    pending: 'В ожидании',
    sending: 'Отправка',
    contractCreation: 'Развертывание контракта',
    contractInteraction: 'Взаимодействие по контракту',
    unknown: 'Неизвестно',
    receive: 'Receive',

    // - Send Transaction / - speedup and cancel tx
    cancelTransaction: 'Отмена транзакции',
    speedUp: 'Speed Up',
    suggestedGasPrice: 'Предлагаемая цена на газ',
    inputGasPrice: 'Исходная цена на газ',
    spend: 'Провести',
    cancelTxDes:
      'Отправка этой заявки не гарантирует, что ваша первоначальная транзакция будет отменена. Если процедура отмены будет успешной, с вас будет взыскана плата за газ, указанная выше.',
    speedupTxDes:
      'Отправка этой заявки не гарантирует, что ваша первоначальная транзакция будет ускорена. Если процедура окажется успешной, с вас будет удержана плата за газ, указанная выше.',
    speedupTransaction: 'Ускорить транзакцию',
    submit: 'Подтвердить',
    customGasPrice: 'Пользовательская цена на газ',
    executedTx:
      'Транзакция выполнена или завершена. Никаких действий не требуется.',
    amount: 'Amount',
    hash: 'Hash',
    nonce: 'Nonce',
    fromAddress: 'From Address',
    expeditedCancellation: 'Expedited Cancellation',

    // - request signature - 1. Sign Text
    signText: 'Подписать текст',
    signThisText: 'Подписать этот текст?',
    disableUnsupportedSign: 'аппаратный кошелек пока не поддерживается',

    // - request signature - 2. Sign Message
    signThisMessage: 'Подписать это сообщение?',
    signWithEthereumTitle: 'Запрос на вход',
    signWithEthereum:
      'Сайт просит вас подписаться, чтобы подтвердить владение этим аккаунтом.',
    signTypeMessage: 'Подписать написанное сообщение',
    message: 'Сообщение',
    typedDataReview: 'Проверьте этот запрос на подпись:',
    typedDataRequestFrom: 'Запрос от',
    typedDataInteractWith: 'Взаимодействие с',
    typedDataInteractWithTooltip:
      'Это контракт, с которым вы взаимодействуете. Защитите себя от мошенников, проверив данные.',
    permitSignatureAuthorization: 'Авторизация подписи',
    permitSpendingCap: 'Лимит расходов',
    permitSpender: 'Спендер',
    permitTooltipTitle: 'Что такое Permit',
    permitTooltipDescription:
      'Подпись разрешения вне сети. После подписи спендер сможет использовать ваши токены в пределах лимита до истечения срока действия — без предварительной транзакции approve и комиссии за газ.',
    permitSpenderTooltip:
      'Контракт или адрес, которому разрешено перемещать токены из вашего кошелька. После подтверждения он сможет использовать ваши токены в пределах лимита расходов. Это не передает право собственности, но злоумышленник может вывести разрешенные токены — проверьте адрес перед подтверждением.',
    unlimited: 'Без ограничений',
    primaryType: 'Основной тип',
    showMore: 'Подробнее',
    myAccount: 'Мой аккаунт',
    siweReviewAlert: 'Просмотр предупреждения',
    siweWarningUrlTitle: 'Подозрительный запрос на вход',
    siweWarningUrl:
      'Сайт, отправляющий запрос, не является сайтом, на который вы входите. Это может быть попыткой кражи ваших учетных данных.',
    siweWarningKnownRisk: 'Я осознаю риск и хочу продолжить.',
    siweWarningAccountTitle: 'Неверный аккаунт',
    siweWarningAccount:
      'Сайт просит вас войти, используя другую учетную запись.',
    siweAlert:
      'Вход может представлять потенциальные риски. Пожалуйста, проверьте.',
    siweModalConfirmBtn: 'Понятно',

    // add SIWE key translations
    siweKeyMessage: 'Сообщение',
    siweKeyUri: 'URL',
    siweKeyNetwork: 'Сеть',
    siweKeyAddress: 'Аккаунт',
    siweKeyVersion: 'Версия',
    siweKeyChainId: 'ID цепи',
    siweKeyNonce: 'Номер транзакции',
    siweKeyIssuedAt: 'Выпущено',
    siweKeyResources: 'Ресурсы',
    siweDomain: 'Домен',

    // - add network
    addNetwork: 'Добавить сеть',
    allowAddNetwork: 'Разрешить этому сайту добавить сеть?',
    warningAddNetwork:
      'Вы доверяете этому сайту? Fluent Wallet не проверяет пользовательские сети.',
    networkName: 'Имя сети',
    networkUrl: 'URL сети',
    chainId: 'Chain ID',
    currencySymbol: 'Символ валюты (Опционально)',
    blockExplorerUrl: 'Блокировать URL-адрес проводника (Опционально)',

    // - add suggested token
    addSuggestedToken: 'Добавить предложенный токен',
    confirmAddSuggestedToken: 'Вы хотите добавить этот токен?',

    // - Switch Network
    switchNetwork: 'Сменить сеть',
    allowSwitchNetwork: 'Разрешить этому сайту сменить сеть?',
    warningSwitchNetwork:
      'В результате выбранная сеть в Fluent Wallet будет заменена на ранее добавленную сеть',

    // - set password page
    setPWD: 'Установите пароль',
    enterPWD: 'Введите пароль',
    enterPWDAgain: 'Введите пароль еще раз',
    rememberPWD:
      'Этот пароль не может быть восстановлен, пожалуйста, запомните его.',
    invalidPassword: 'Неверный пароль',
    invalidConfirmPassword: 'Подтвержденый пароль не соответствует.',
    // - welcome page
    hello: 'Привет',

    // - migration
    migration: 'Переход в один клик',

    // account management
    accountManagement: 'Управление учетной записью',
    lock: 'Блокировка',
    enterPassword: 'Введите пароль, чтобы продолжить',
    viewSeed: 'Показать секретную фразу',
    hide: 'Скрыть',
    delete: 'Удалить',
    groupDeleteWarning: 'Невозможно удалить текущую группу учетных записей.',
    accountDeleteWarning: 'Невозможно удалить текущий аккаунт.',
    accountHideWarning: 'Невозможно скрыть текущий аккаунт.',
    lastAccountHideWarning: 'Keep at least one account in this group.',
    ledgerTips: 'Этот аккаунт(ы) можно использовать только в {{network}}.',

    // Network Management
    networkManagement: 'Управление сетью',
    newRpcUrl: 'RPC URL',
    networkType: 'Тип сети',
    wrongRpcUrl: 'Не удалось получить Сhain ID. Ваш URL RPC корректен?',
    networkDeleteWarning: 'Невозможно удалить текущую сеть.',
    duplicateNetworkEndpoint: 'Дубликат конечной точки сети.',
    urlWarning: 'URL-адреса требуют соответствующей приставки HTTP/HTTPS.',
    invalidRpcUrl: 'Неверный URL RPC',
    resetDefaultRpcUrl: 'Restore defaults',

    // Advanced Settings
    AdvancedSettings: 'Расширенные настройки',
    priorityConnection: 'Приоритет подключения',
    priorityConnectionDes:
      'Fluent Wallet будет первой альтернативой при подключении к любому dApp в сетях EVM.',
    showTestnet: 'Показать тестовую сеть',
    showTestnetDes:
      'Выберите этот параметр, чтобы показать тестовые сети в списке сетей.',
    enableSimulate: 'Симуляция eSpace',
    enableSimulateDes:
      'После включения этой настройки на страницах подписания транзакций Conflux eSpace появится кнопка «Симулировать», позволяющая просматривать возвращаемые значения, трассировку транзакций и журналы. Доступно только в сети eSpace; Core Space и Ethereum не поддерживаются.',
    eip7702Upgrade: 'Обновление EIP-7702',
    eip7702UpgradeIntro:
      'После обновления до EIP-7702 ваш аккаунт получит дополнительные <Highlight>умные функции</Highlight>:',
    eip7702FlexibleGasTitle: 'Гибкая оплата газа',
    eip7702FlexibleGasDesc:
      'Оплачивайте комиссии за газ нативным токеном или за счет доступного спонсорства.',
    eip7702BatchTransactionsTitle: 'Объединение нескольких транзакций',
    eip7702BatchTransactionsDesc:
      'Экономьте больше газа с пакетными транзакциями.',
    eip7702DappSupportTitle: 'Расширенная поддержка dApp',
    eip7702DappSupportDesc:
      'Откройте доступ к более умным операциям с EIP-7702.',
    eip7702SupportedNetwork: 'Поддерживаемые сети',
    eip7702SwitchRequiredTitle: 'Требуется смена привязки',
    eip7702SwitchRequiredDesc:
      'Этот аккаунт сейчас привязан к стороннему контракту. Переключитесь на Fluent Wallet для лучшего опыта.',
    eip7702SponsoredUpgradeTitle: 'Включить обновление EIP-7702',
    eip7702SponsoredUpgradeDesc:
      'После обновления вашему аккаунту станут доступны следующие интеллектуальные функции.',
    eip7702SponsoredDescription:
      'Эта транзакция подходит для спонсорской оплаты газа. После обновления аккаунт получит следующие интеллектуальные функции. Вы можете отозвать это разрешение в любое время в настройках.',
    eip7702SponsoredBenefitsTitle: 'Получите больше преимуществ',
    eip7702SponsoredGasFreeDapps:
      'Транзакции без оплаты газа в поддерживаемых dApp',
    eip7702SponsoredFlexibleGas: 'Гибкая оплата газа',
    eip7702SponsoredBatchTransactions: 'Объединение нескольких транзакций',
    eip7702SponsoredUpgradeConfirm: 'Включить и продолжить',
    eip7702SponsoredSwitchTitle: 'Переключиться на сервис EIP-7702',
    eip7702SponsoredSwitchConfirm: 'Переключиться и продолжить',
    eip7702SwitchInfoTitle: 'Переключиться на сервис EIP-7702',
    eip7702SwitchInfoDesc:
      'Этот аккаунт сейчас привязан к стороннему контракту. Переключитесь на Fluent Wallet для лучшего опыта.',
    eip7702SwitchInfoBenefitsTitle: 'Получите больше возможностей',
    eip7702SwitchInfoConfirm: 'Переключиться и продолжить',
    eip7702Delegation: 'Делегирование EIP-7702',
    tx7702Delegation: 'Делегирование 7702',
    eip7702Switch: 'Переключение EIP-7702',
    eip7702Revoke: 'Отзыв EIP-7702',
    delegateTo: 'Делегировать на',
    bind: 'Привязать',
    enable: 'Включить',
    revoke: 'Отозвать',
    openSidePanel: 'Открыть в боковой панели',
    closeSidePanel: 'Открыть во всплывающем окне',

    // About
    about: 'О проекте',
    website: 'Веб-сайт',
    feedback: 'Обратная связь',
    docs: 'Документы',
    version: 'Версия',

    // Authorized Website
    authorizedWebsite: 'Авторизованные веб-сайты',
    noAuthorizedWebsite: 'Веб-сайт не авторизован',

    // Developer Mode
    developerMode: 'Режим разработчика',
    compatibilityMode: 'Режим совместимости',
    compatibilityDes:
      'Fluent Wallet со временем перестанет поддерживать API ConfluxPortal. Выключите это режим, чтобы сделать Fluent Wallet несовместимым с API ConfluxPortal. Только для разработчиков в целях тестирования.',

    // backup
    backupIdentity: 'Резервная секретная фраза',
    backupSeedDes:
      'Пожалуйста, создайте резервную копию секретной фразы в правильном порядке. Не делитесь и не храните в сетевом окружении.',
    backupPk: 'Резервная учетная запись',
    backupPkDes:
      'Это ваш приватный ключ. Его получение означает право собственности на все активы. Пожалуйста, храните его в безопасности. После утери его невозможно восстановить.',
    confluxPathStandard: 'Conflux Core Wallet',
    confluxPathStandardDes: "Генерируется по стандарту пути Conflux 'm/503''",
    ethereumPathStandard: 'Ethereum Wallet',
    ethereumPathStandardDes: "Generated by Ethereum path standard 'm/60'",

    transferAmountExceedsAllowance:
      'Сумма перевода превышает допустимый размер',
    balanceIsNotEnough: 'Недостаточный баланс',
    gasFeeIsNotEnough: 'Недостаточная цена за газ',
    contractError: 'Ошибка в контракте: ',
    invalidPasswordFromRpc: 'Неверный пароль',
    changeNetworkError: 'Ошибка изменения сети',

    // hardware guard
    connectHardwareWallet: 'Подключить аппаратный кошелек',
    supportLedger: 'Ledger теперь поддерживается..',
    ledgerGuardDes: 'Как создать кошелек Conflux Core в Ledger?',
    followConnectLedgerSteps:
      'Для подключения Ledger выполните следующие действия.',
    steps: 'Шаги {{number}}',
    pluginHardwareWallet:
      'Подключите аппаратный кошелек к компьютеру через порт USB.',
    selectLedgerApp: 'Select and open {{appName}} App.',
    hardwareAccountTips: 'Added account(s) is available on {{chain}}',
    ready: 'Готово',
    specifiedConnectedChain:
      '<Container><Content>Connect Ledger on</Content><CurrentNetworkDisplay/></Container>',

    // connect hardware wallet
    searchHwWallet: 'Поиск кошелька',
    connectLedgerTips:
      'Подключите свой Ledger, убедитесь, что он разблокирован, и что в браузере установлены разрешения.',
    connectLedger: 'Подключите ваш Ledger',
    connectLedgerDes: 'Нажмите на кнопку ниже для авторизации соединения.',
    waitForPermission: 'Ожидание разрешения',
    connectFailed: 'Не удалось установить соединение',
    retry: 'Повторить',
    openLedgerApp: 'Открыть приложение для {{appName}}',
    openLedgerAppDes:
      'Выберите и откройте приложение для {{appName}} в вашем устройстве Ledger.',
    chooseAddress: 'Выберите адрес',
    hdPath: 'Путь HD',
    chooseHwAddress: 'Выберите адрес, который вы хотите импортировать:',
    capNext: 'Далее',
    capPrev: 'Назад',
    adding: 'Добавление',
    keepHwConnected: 'Пожалуйста, поддерживайте соединение с Ledger.',
    accountAdded: 'Учетная запись добавлена',
    importedHwAccount:
      'Теперь вы можете получить доступ к своему кошельку Ledger из Fluent Wallet. Пожалуйста, вернитесь к расширению.',
    done: 'Выполнено',
    refreshLater: 'Пожалуйста, повторите попытку позже',
    hardwareWallet: 'Аппаратный кошелек',
    pKeyGroupName: 'Имя учетной записи',

    // confirm hw Modal
    waitingForSign: 'Ожидание входа',
    rejected: 'Отклонено',
    waitingContent: 'Пожалуйста, подтвердите эту операцию в вашем Ledger',
    rejectedContent: 'Транзакция была отклонена.',
    copyError: 'Копировать код ошибки',
    gasSponsorshipRefreshRequiredTitle:
      'Спонсорская оплата газа недействительна',
    gasSponsorshipRefreshRequiredContent:
      'Спонсорская оплата газа для этой транзакции больше недействительна. Отправьте транзакцию повторно.',
    // conflux confirm tx error
    txPoolFull: 'Пул транзакций заполнен',
    nodeInCatchUpMode: 'Узел в режиме сихронизации',
    canNotRecoverPubKey: 'Невозможно восстановить открытый ключ',
    rlpIncorrectListLen: 'Неправильная информация о размере списка RLP',
    chainIdMismatch: 'Chain ID  не совпадает',
    zeroGasPrice: 'Цена на газ не может быть равна 0',
    tooDistantFuture: 'Номер (Nonce) слишком большой',
    duplicateTx: 'Повторная транзакция',
    epochHeightOutOfBound: 'Высота эпохи за пределами границ',
    gasExceedsLimit: 'Газ превышает допустимый предел',
    tooStaleNonce: 'Слишком устаревший номер (Nonce)',
    replacedWithHigherGasPriceTx: 'Повторная транзакция',
    gasPriceTooLow: 'Gas price too low',
    wrongAddressType: 'Wrong address type',
    notEnoughBaseGas: 'Not enough base gas',
    unknownError: 'Неизвестная ошибка',

    // ethereum confirm tx error
    replaceUnderpriced: 'Слишком низкая цена на газ',
    gasTooLow: 'Слишком низкая цена на газ',
    gasLimitReached: 'Достигнут предел газа',
    oversizedData: 'Данные слишком большие',
    nonceTooHigh: 'Номер (Nonce) слишком большой',
    nonceMax: 'Номер (Nonce)слишком большой',
    insufficientFunds: 'Недостаточно средств',
    intrinsicGas: 'Внутренний газ слишком низкий',
    txTypeNotSupported: 'Неподдерживаемый тип транзакции',
    feeCapVeryHigh: 'Слишком высокая цена газа',
    feeCapTooLow: 'Слишком низкая цена газа',
    tipAboveFeeCap: 'Ошибка приоритетной платы',
    tipVeryHigh: 'Ошибка приоритетной платы',

    // confirm hw alert
    ledgerIsNotConnected: 'Ledger не подключен',
    openExpandView: 'Откройте расширение Fluent Wallet для подключения',
    hwOpenApp:
      'Прежде чем продолжить, убедитесь, что приложение для {{appName}} открыто.',

    // error page
    errorTile: 'Ошибка',
    errorDes: 'Упс! Что-то пошло не так',
    routeError: 'Извините! Страница, которую вы ищете, не существует.',
    errorCode: 'Код ошибки',
    feedBackCode: 'Скопировать код и предоставить обратную связь',
    fullNodeError: 'Невозможно подключиться к узлу RPC.',
    close: 'Закрыть',
    reload: 'Перезагрузка',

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
    tokenNotableTitle: 'Токен, представляющий общественный интерес',
    tokenNotableDesc:
      'По оценке ConfluxScan, этот токен представляет общественный интерес.',
    tokenVerifiedTitle: 'Верифицированный токен',
    tokenVerifiedDesc:
      'Адрес контракта этого токена прошёл верификацию на ConfluxScan.',
    tokenUnverifiedTitle: 'Неверифицированный токен',
    tokenUnverifiedDesc:
      'Контракт этого токена не прошёл верификацию на ConfluxScan. Пожалуйста, самостоятельно оцените риски.',
    contractNotableTitle: 'Контракт, представляющий общественный интерес',
    contractNotableDesc:
      'По оценке ConfluxScan, этот контракт представляет общественный интерес.',
    contractVerifiedTitle: 'Верифицированный контракт',
    contractVerifiedDesc: 'Этот контракт прошёл верификацию на ConfluxScan.',
    contractUnverifiedTitle: 'Неверифицированный контракт',
    contractUnverifiedDesc:
      'Этот контракт не прошёл верификацию на ConfluxScan. Пожалуйста, самостоятельно оцените риски перед подтверждением.',

    // estimate changes
    estimateChanges: 'Ожидаемые изменения',
    estimateChangesTooltip:
      'Ожидаемые изменения показывают, как могут измениться ваши активы, если вы подтвердите эту транзакцию. Это лишь прогноз, а не гарантия.',
    unableEstimateChanges:
      'Не удалось оценить изменения активов. Проверьте детали транзакции перед подтверждением.',
    youSend: 'Вы отправляете',
    youReceive: 'Вы получаете',
    youMaximumSend: 'Максимум к отправке',
    youMinimumReceive: 'Минимум к получению',
    swapDetails: 'Детали обмена',
    swapDetailsTooltip:
      'Суммы и лимиты взяты из параметров запроса на обмен без учёта результатов симуляции. Фактически потраченные и полученные суммы могут отличаться.',
  },
}

export default ru

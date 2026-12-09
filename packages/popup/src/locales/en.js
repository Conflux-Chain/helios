const en = {
  translation: {
    // - phishing protection
    phishingReviewAlert: 'Review alert',
    phishingWarningTitle: 'Suspicious website request',
    phishingWarningContent:
      'This site is flagged for phishing. Continuing could compromise your assets.',
    phishingRequestWarning: 'This request may pose risks. Please review.',
    phishingSiteWarning: 'This site may be a phishing site.',
    phishingKnownRisk: 'I understand the risk',
    phishingContinueAnyway: 'Continue anyway',

    // - portfolio
    portfolioUpdating: 'Updating assets',
    portfolioUpdatingAt: 'Updating assets, last updated at {{time}}',
    portfolioUpdateFailed: 'Update failed',
    portfolioUpdatedAt: 'Updated at {{time}}',
    portfolioLastUpdatedAt: 'Last update at {{time}}',
    portfolioRetry: 'Try again',
    // - common
    cancel: 'Cancel',
    simulate: 'Simulate',
    create: 'Create',
    next: 'Next',
    import: 'Import',
    confirm: 'Confirm',
    save: 'Save',
    ok: 'OK',
    sign: 'Sign',
    switch: 'Switch',
    no: 'No',
    yes: 'Yes',
    copiedSuccess: 'Copied',
    invalidAddress: 'Please enter valid cfx address or .web3 username',
    invalidHexAddress: 'Please enter valid hex address or ens',
    unChecksumAddress: 'Invalid address, make sure the letter case is correct',
    protocol: 'Protocol',
    viewData: 'View Data',
    learnMore: 'Learn More',
    optional: 'optional',
    back: 'Back',
    transactionDetails: 'Transaction Details',
    functionName: 'Function',
    hexData: 'Hex Data',
    add: 'Add',
    notFilled: 'Not filled',
    unCaughtErrMsg: 'something goes wrong',

    // - homepage
    send: 'Send',
    history: 'History',
    assets: 'Assets',
    crossSpace: 'Cross Space',

    // - homepage / dapp footer
    noConnectedDapp: 'Not connected to current website',
    connected: 'Connected',
    disconnect: 'Disconnect',
    disconnectTitle: 'Disconnect',
    disconnectContent: 'Disconnect this website?',

    // - homepage / dapp connect site popup
    connectSite: 'Connect to this Website?',
    permissionRequest: 'Permission Request',
    allowPermission: 'Allow these permissions for this site?',
    selectNetwork: 'Which network want to use?',
    selectAuthorizedAccounts: 'Authorized account',
    selectAll: 'All',
    connect: 'Connect',
    chooseNetwork: 'Choose Network',
    viewSelectedAddress: 'View selected account public address',
    viewMultiAddress: 'View selected account‘s multi-chain address',

    // - homepage / authorize single account
    authorizeCurrentAccount: 'Authorize {{currentAccount}}',
    needAuthTitle: 'Need authorization',
    needAuthContent:
      'This Account has not authorized to this site.<br/>Authorize this site to use {{accountName}} ？',

    // - homepage / account management / account list
    myAccounts: 'My Accounts',
    addAccount: 'Add Account',
    search: 'Search',

    // homepage / account management / create account
    manyAccounts: '{{accountNum}} Accounts',
    oneAccount: '1 Account',

    newAccount: 'Create Account',
    createAccount: 'Create a new account',
    useExistingSeed: 'Use existing Seed Phrase',
    faster: 'Faster',
    useExistingSeedDes: 'Use HD Wallet, no need to backup again.',
    newSeedPhrase: 'New Seed Phrase',
    newSeedPhraseDes: 'Create a new Seed Phrase and Backup.',
    importExistingAccount: 'Import Account',
    seedPhrase: 'Seed Phrase',
    seedPhraseDes: 'The Seed Phrase consists of words separated by spaces.',
    pKey: 'Private Key',
    pKeysDes: 'Enter the plaintext private key.',
    ledgerDes: 'Use your Ledger wallet.',

    // homepage / account management / create account / 1. use existing seed phrase
    accountName: 'Account Name',
    selectSeedPhrase: 'Select a Seed Phrase Group',

    // homepage / account management / create account / 2. new seed phrase
    seedGroupName: 'Seed Phrase Group Name',
    invalidWord: 'Invalid Word',
    seedCreateTitle: 'Next, the Seed Phrase will be displayed',
    seedCreateContent:
      'Obtaining the Seed Phrase is equivalent to owning the assets in the wallet.<br/>Once the Seed Phrase is lost, it cannot be retrieved, please keep it properly',

    // homepage / account management / create account / 2. new seed phrase / backup seed phrase
    backupSeedTitle: 'Backup Seed Phrase',
    backupSeedContent:
      'Please copy the Seed Phrase in order.<br/>Do not share and store Seed Phrase in a networked environment.',
    confirmSeedTitle: 'Check Seed Phrase',
    confirmSeedContent:
      'Please click the Seed Phrase in order to ensure correct backup.',
    confirmSeedError: 'Mistakes in Seed Phrase.',

    // homepage / / account management / create account / 3. Import existing account
    seedImport: 'Import Seed Phrase',
    seedImportPlaceholder:
      'The Seed Phrase consists of words separated by spaces. Separate each word entered by a space.',
    seedPhraseRequired: 'Please type your seed phrase.',
    duplicateSeedError: 'This seed Phrase already in your wallet.',
    invalidSeed: 'Invalid Seed Phrase, check again.',

    // homepage / / account management / create account / 4. Import account with private key
    pKeyImport: 'Import Private Key',
    pKeyImportPlaceholder: 'Type your Private Key here.',
    privateKeyRequired: 'Please type your private key.',
    duplicatePkError: 'This Private Key already in your wallet.',
    invalidPrivateKey: 'Invalid Key, check again.',

    // - Network
    network: 'Network',
    mainnet: 'Mainnet',
    testnet: 'Testnet',
    custom: 'Custom',
    switchTestnetDisplay:
      '<Container><SwitchButton>Show/Hide</SwitchButton>test networks</Container>',

    // - add token
    addToken: 'Add Token',
    searchToken: 'Search by name or address',
    searchResults: 'Search Results',
    noResult: 'No result',
    remove: 'Remove',

    // welcome page
    welcomeToConflux: 'Welcome to Conflux Network',

    // - login page
    welcomeBack: 'Welcome Back',
    welcome: 'Enter the Web3 world',
    password: 'Enter your password',
    unlock: 'Unlock',
    passwordRulesWarning:
      'Use 8 ~ 128 characters with a mix of letters & numbers.',
    en: 'English',
    zh: '简体中文',
    fr: 'Français (Communauté)',
    ru: 'Pусский (Cообщество)',
    uk: 'Українська (Cпільнота)',

    // - Send Transaction
    // - Send Transaction / send transaction
    sendTransaction: 'Send Transaction',
    toAddressLabel: 'Send To',
    cnsAddressPlaceholder: 'Address(cfx*:), or Username',
    ensAddressPlaceholder: 'Address (0x...) or ENS Domains',
    cfxAddressPlaceholder: 'Enter an address in Base32 format (cfx*:)',
    ethAddressPlaceholder: 'Enter an address in Hex (0x...)',
    tokenAndAmount: 'Token and Amount',
    available: 'Available: ',
    max: 'MAX',
    web3Name: '.web3 username',
    alternativeName: 'account name/memo',

    // - Send Transaction / choose token
    chooseToken: 'Choose Token',
    tokenList: 'Token list',
    noTxnWarning:
      'This address DOES NOT have any historical transactions, please double check',

    // - Send Transaction / Sign Transaction
    signTransaction: 'Sign Transaction',
    sendToken: 'Send Token',
    toAddress: 'To Address',
    gasFee: 'Gas fee',
    gasSponsorship: 'Gas Sponsorship',
    lowGasPriceWarning: 'Low fee may take longer.',
    edit: 'Edit',
    sponsored: 'Sponsored',
    partSponsored: 'Partially Sponsored',

    // - Call bundle confirmation
    signBatchTransaction: 'Sign Batch Transaction',
    signatureRequest: 'Signature Request',
    callBundleCallTitle: 'Transaction {{number}}',
    callBundleInteractingWith: 'Interacting with',
    callBundleData: 'Data',
    callBundleHex: 'Hex',
    callBundleTransactionCount_one: 'Includes {{count}} transaction',
    callBundleTransactionCount_other: 'Includes {{count}} transactions',
    callBundleAtomicExecution: 'Atomic execution',
    callBundleAtomicExecutionDescription:
      'All operations in this batch execute together. If any operation fails, all operations are reverted.',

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
    gasPrice: 'Gas Price',
    gasLimit: 'Gas Limit',
    storageFee: 'Storage Fee',
    storageLimit: 'Storage Limit',
    totalFee: 'Total Fee',
    customNonce: 'Custom Nonce',
    gasPriceErr: 'The minimum Gas Price is {{amount}} {{unit}}',
    maxFeePerGasLowErr: 'Max Fee Per Gas must be greater than 0 {{unit}}',
    maxPriorityFeePerGasLowErr:
      'The minimum typed value is {{amount}} {{unit}}',
    maxPriorityFeePerGasHighErr: 'Typed value <= "Max Fee Per Gas" is required',
    gasLimitMinErr: 'Gas Limit must be at least {{gasUsed}}',
    gasLimitMaxErr: 'Gas Limit must be at most {{gasMax}}',
    nonceErr: 'Nonce >= 0 is required',

    // - Send Transaction / Sign Transaction / 2. transaction result
    transactionSubmit: 'Transaction Submitted',
    viewOnScan: 'View on Scan',

    // - Send Transaction / Sign Transaction / 3. token approve - confirm transaction
    approveToken: 'Token Approval',
    approveTo: 'Approve To',
    spendingCap: 'Spending cap',
    spender: 'Spender',
    contract: 'Contract',
    allowLimit: 'Allow Limit',
    action: 'Action',
    balance: 'Balance',
    createContract: 'Deploy Contract',
    currentAccount: 'My account',
    interactingWith: 'Interacting with',

    // - Send Transaction / Sign Transaction / 3. token approve -  edit approve limit permissions
    editPermission: 'Edit Permission',
    spendLimitPermission: 'Spend Limit Permission',

    // approve allowance
    allowSpendDes:
      'Allow {{dapp}} to withdraw and spend up to the following amount:',
    proposedApprovalLimit: 'Proposed approval limit',
    proposedApprovalLimitDes: 'Spend limit request by {{dapp}}',
    customSpendLimit: 'Custom spend limit',
    customSpendLimitDes: 'Enter a max spend limit',
    customLimitErr: 'Limit must be greater than 0 {{unit}}',

    // - Send Transaction / - history
    activity: 'Activity',
    failed: 'Failed',
    executed: 'Executed',
    pending: 'Pending',
    sending: 'Sending',
    contractCreation: 'Contract Deployment',
    contractInteraction: 'Contract Interaction',
    unknown: 'Unknown',
    receive: 'Receive',

    // - Send Transaction / - speedup and cancel tx
    cancelTransaction: 'Cancel Transaction',
    speedUp: 'Speed Up',
    suggestedGasPrice: 'Suggested Gas Price',
    inputGasPrice: 'Input Gas Price',
    spend: 'Spend',
    cancelTxDes:
      'Submitting this attempt does not guarantee your original transaction will be cancelled. If the cancellation attempt is successful, you will be charged the transaction gas fee above.',
    speedupTxDes:
      'Submitting this attempt does not guarantee your original transaction will be accelerated. If the acceleration attempt is successful, you will be charged the transaction gas fee above.',
    speedupTransaction: 'Speed up Transaction',
    submit: 'Submit',
    customGasPrice: 'Custom Gas Price',
    executedTx:
      'The transaction has been executed or finished.No action required.',
    amount: 'Amount',
    hash: 'Hash',
    nonce: 'Nonce',
    fromAddress: 'From Address',
    expeditedCancellation: 'Expedited Cancellation',

    // - request signature - 1. Sign Text
    signText: 'Sign Text',
    signThisText: 'Sign this Text?',
    disableUnsupportedSign: 'hardware wallet is not yet supported.',

    // - request signature - 2. Sign Message
    signThisMessage: 'Sign this Message?',
    signTypeMessage: 'Sign Type Message',
    message: 'Message',
    typedDataReview: 'Please review this signature request:',
    typedDataRequestFrom: 'Request from',
    typedDataInteractWith: 'Interact with',
    typedDataInteractWithTooltip:
      "This is the contract you're interacting with. Protect yourself from scammers by verifying the details.",
    permitSignatureAuthorization: 'Signature Authorization',
    permitSpendingCap: 'Spending cap',
    permitSpender: 'Spender',
    permitTooltipTitle: 'What is Permit',
    permitTooltipDescription:
      'An off-chain approval signature. After you sign, the spender can use your tokens up to the cap before the deadline—no prior approve tx and no gas fee.',
    permitSpenderTooltip:
      'The contract or address allowed to move tokens from your wallet. After you confirm, it can use your tokens up to the spending cap. This does not transfer ownership, but a malicious spender can drain approved tokens—verify the address before confirming.',
    unlimited: 'Unlimited',
    primaryType: 'Primary type',
    showMore: 'More',
    myAccount: 'My account',

    // - request signature - Sign in with Ethereum
    signWithEthereumTitle: 'Sign-in request',
    signWithEthereum:
      'A site wants you to sign in to prove you own this account.',
    siweReviewAlert: 'Review alert',
    siweWarningUrlTitle: 'Suspicious sign-in request',
    siweWarningUrl:
      "The site making the request is not the site you're signing into. This could be an attempt to steal your login credentials.",
    siweWarningKnownRisk:
      'I have acknowledged the risk and still want to proceed.',
    siweWarningAccountTitle: 'Wrong account',
    siweWarningAccount:
      'The site is asking you to log in using a different account.',
    siweAlert: 'Sign-in may pose potential risks. Please review.',
    siweModalConfirmBtn: 'Got it',

    siweKeyMessage: 'Message',
    siweKeyUri: 'URL',
    siweKeyNetwork: 'Network',
    siweKeyAddress: 'Account',
    siweKeyVersion: 'Version',
    siweKeyChainId: 'Chain ID',
    siweKeyNonce: 'Nonce',
    siweKeyIssuedAt: 'Issued',
    siweKeyResources: 'Resources',
    siweDomain: 'Domain',
    // - add network
    addNetwork: 'Add Network',
    allowAddNetwork: 'Allow this site to add a network?',
    warningAddNetwork:
      'Do you trust this site? Fluent Wallet does not verify custom networks.',
    networkName: 'Network Name',
    networkUrl: 'Network URL',
    chainId: 'Chain ID',
    currencySymbol: 'Currency Symbol (Optional)',
    blockExplorerUrl: 'Block Explorer URL (Optional)',

    // - add suggested token
    addSuggestedToken: 'Add suggested token',
    confirmAddSuggestedToken: 'Would you like to add this token?',

    // - Switch Network
    switchNetwork: 'Switch Network',
    allowSwitchNetwork: 'Allow this site to switch the network?',
    warningSwitchNetwork:
      'This will switch the selected network within Fluent to a previously added network',

    // - set password page
    setPWD: 'Set the password',
    enterPWD: 'Enter the password',
    enterPWDAgain: 'Enter the password again',
    rememberPWD: 'This password cannot be retrieved, please remember.',
    invalidPassword: 'Wrong Password.',
    invalidConfirmPassword: 'Confirm password does not match.',
    // - welcome page
    hello: 'Hello',

    // - migration
    migration: 'One-Click Migration',

    // account management
    accountManagement: 'Account Management',
    lock: 'Lock',
    enterPassword: 'Enter your password to continue',
    viewSeed: 'Reveal secret Seed Phrase',
    hide: 'Hide',
    delete: 'Delete',
    groupDeleteWarning: 'Can not delete current account group.',
    accountDeleteWarning: 'Can not delete current account.',
    accountHideWarning: 'Can not hide current account.',
    lastAccountHideWarning: 'Keep at least one account in this group.',
    ledgerTips: 'This account(s) can only be used on {{network}}.',

    // Network Management
    networkManagement: 'Network Management',
    newRpcUrl: 'RPC URL',
    networkType: 'Network Type',
    wrongRpcUrl: 'Could not fetch chain ID. Is your RPC URL correct?',
    networkDeleteWarning: 'Can not delete current network.',
    duplicateNetworkEndpoint: 'Duplicate network endpoint.',
    urlWarning: 'URLs require the appropriate HTTP/HTTPS prefix.',
    invalidRpcUrl: 'Invalid RPC URL',
    resetDefaultRpcUrl: 'Restore defaults',

    // Advanced Settings
    AdvancedSettings: 'Advanced Settings',
    priorityConnection: 'Priority Connection',
    priorityConnectionDes:
      'Fluent will be the first option when connecting to any dApp on EVM networks.',
    showTestnet: 'Show Testnet',
    showTestnetDes: 'Select this to show test networks in network list.',
    enableSimulate: 'eSpace Simulate',
    enableSimulateDes:
      'When enabled, Simulate appears on Conflux eSpace signing pages for return values, Trace, and Logs. Available only on eSpace — not supported on Core Space or Ethereum.',
    eip7702Upgrade: 'EIP-7702 Upgrade',
    eip7702UpgradeIntro:
      'By upgrading EIP-7702, your account gains additional <Highlight>smart features</Highlight>:',
    eip7702FlexibleGasTitle: 'Flexible gas payments',
    eip7702FlexibleGasDesc:
      'Pay gas fees with native tokens or available sponsorship.',
    eip7702BatchTransactionsTitle: 'Bundle multiple transactions',
    eip7702BatchTransactionsDesc: 'Save more gas with batch transactions.',
    eip7702DappSupportTitle: 'Extra dApp support',
    eip7702DappSupportDesc: 'Unlock smarter transactions with EIP-7702.',
    eip7702SupportedNetwork: 'Supported network',
    eip7702SwitchRequiredTitle: 'Bind switch required',
    eip7702SwitchRequiredDesc:
      'This account currently bound to a third party contract. Switch to Fluent Wallet for a better experience.',
    eip7702SponsoredUpgradeTitle: 'Enable EIP-7702 Upgrade',
    eip7702SponsoredUpgradeDesc:
      'By upgrading, your account gains the following smart features.',
    eip7702SponsoredDescription:
      'This transaction is eligible for gas sponsorship. By upgrading, your account gains smart features as followed. You can revoke it anytime in Settings.',
    eip7702SponsoredBenefitsTitle: 'Enjoy more benefits',
    eip7702SponsoredGasFreeDapps: 'Gas-free transactions on supported DApps',
    eip7702SponsoredFlexibleGas: 'Flexible gas payments',
    eip7702SponsoredBatchTransactions: 'Bundle multiple transactions',
    eip7702SponsoredUpgradeConfirm: 'Upgrade and continue',
    eip7702SponsoredSwitchTitle: 'Switch to EIP-7702 service',
    eip7702SponsoredSwitchConfirm: 'Switch and continue',
    eip7702SwitchInfoTitle: 'Switch to EIP-7702 service',
    eip7702SwitchInfoDesc:
      'This account currently bound to a third party contract. Switch to Fluent Wallet for a better experience.',
    eip7702SwitchInfoBenefitsTitle: 'Enjoy more benefits',
    eip7702SwitchInfoConfirm: 'Switch and continue',
    eip7702Delegation: 'EIP-7702 Delegation',
    tx7702Delegation: '7702 Delegation',
    eip7702Switch: 'EIP-7702 Switch',
    eip7702Revoke: 'EIP-7702 Revoke',
    delegateTo: 'Delegate to',
    bind: 'Bind',
    enable: 'Enable',
    revoke: 'Revoke',
    openSidePanel: 'Open as sidebar',
    closeSidePanel: 'Open as popup',

    // About
    about: 'About',
    website: 'Website',
    feedback: 'Feedback',
    docs: 'Docs',
    version: 'Version',

    // Authorized Website
    authorizedWebsite: 'Authorized Websites',
    noAuthorizedWebsite: 'No website authorized',

    // Developer Mode
    developerMode: 'Developer Mode',
    compatibilityMode: 'Compatibility Mode',
    compatibilityDes:
      'Fluent will eventually stop supporting ConfluxPortal API.Turn off the switch to make Fluent incompatible with the ConfluxPortal API. Only for developers to test.',

    // backup
    backupIdentity: 'Backup Seed Phrase',
    backupSeedDes:
      'Please back up the Seed Phrase in the correct order. Don’t share and store in networked environment.',
    backupPk: 'Backup Account',
    backupPkDes:
      'This is your private key. Acquiring means owning all assets. Please keep it safe. Once lost, it cannot be retrieved.',
    confluxPathStandard: 'Conflux Core Wallet',
    confluxPathStandardDes: "Generated by Conflux path standard 'm/503'",
    ethereumPathStandard: 'Ethereum Wallet',
    ethereumPathStandardDes: "Generated by Ethereum path standard 'm/60'",

    transferAmountExceedsAllowance: 'Transfer amount exceeds allowance',
    balanceIsNotEnough: 'Insufficient balance',
    gasFeeIsNotEnough: 'Insufficient gas fee',
    contractError: 'Contract error: ',
    invalidPasswordFromRpc: 'Invalid password',
    changeNetworkError: 'Change network error',

    // hardware guard
    connectHardwareWallet: 'Connect Hardware Wallet',
    supportLedger: 'Ledger is now supported.',
    ledgerGuardDes: 'How to create a Conflux Core Wallet in Ledger?',
    followConnectLedgerSteps:
      'Please follow the below steps to connect Ledger.',
    steps: 'Steps {{number}}',
    pluginHardwareWallet:
      'Plug your hardware wallet into your computer using the USB port.',
    selectLedgerApp: 'Select and open {{appName}} App.',
    hardwareAccountTips: 'Added account(s) is available on {{chain}}',
    ready: 'Ready',
    specifiedConnectedChain:
      '<Container><Content>Connect Ledger on</Content><CurrentNetworkDisplay/></Container>',

    // connect hardware wallet
    searchHwWallet: 'Searching for wallet',
    connectLedgerTips:
      'Connect your Ledger, make sure it is unlocked, and that you have approved permissions in your browser.',
    connectLedger: 'Connect your Ledger',
    connectLedgerDes: 'Check the button below to authorize the connection.',
    waitForPermission: 'Waiting for permission',
    connectFailed: 'Connection Failed',
    retry: 'Retry',
    openLedgerApp: 'Open {{appName}} App',
    openLedgerAppDes: 'Select and open {{appName}} App in your Ledger device.',
    chooseAddress: 'Choose Address',
    hdPath: 'HD Path',
    chooseHwAddress: 'Choose the address you want to import:',
    capNext: 'NEXT',
    capPrev: 'PREV',
    adding: 'Adding',
    keepHwConnected: 'Please keep your ledger connected.',
    accountAdded: 'Account Added',
    importedHwAccount:
      'You can now access your Ledger wallet from within Fluent. Please return to the extension.',
    done: 'Done',
    refreshLater: 'Please try again later',
    hardwareWallet: 'Hardware Wallet',
    pKeyGroupName: 'Account name',

    // confirm hw Modal
    waitingForSign: 'Waiting for Sign',
    rejected: 'Rejected',
    waitingContent: 'Please confirm this transaction in your Ledger.',
    rejectedContent: 'Transaction has been rejected.',
    copyError: 'Copy error code',
    gasSponsorshipRefreshRequiredTitle: 'Gas Sponsorship No Longer Valid',
    gasSponsorshipRefreshRequiredContent:
      'This gas sponsorship is no longer valid. Please resubmit your transaction.',
    // conflux confirm tx error
    txPoolFull: 'Transaction pool is full',
    nodeInCatchUpMode: 'Node in catch-up mode',
    canNotRecoverPubKey: 'Unable to recover public key',
    rlpIncorrectListLen: 'Incorrect RLP list length',
    chainIdMismatch: 'Chain ID does not match',
    zeroGasPrice: 'Gas price cannot be 0',
    tooDistantFuture: 'Nonce is too large',
    duplicateTx: 'Duplicate Transaction',
    epochHeightOutOfBound: 'Epoch height out of bound',
    gasExceedsLimit: 'Gas exceeds limit',
    tooStaleNonce: 'Too Stale Nonce',
    replacedWithHigherGasPriceTx: 'Duplicate Transaction',
    gasPriceTooLow: 'Gas price too low',
    wrongAddressType: 'Wrong address type',
    notEnoughBaseGas: 'Not enough base gas',
    unknownError: 'Unknown Error',

    // ethereum confirm tx error
    replaceUnderpriced: 'Gas too low',
    gasTooLow: 'Gas too low',
    gasLimitReached: 'Gas limit reached',
    oversizedData: 'Data is oversized',
    nonceTooHigh: 'Nonce is too large',
    nonceMax: 'Nonce is too large',
    insufficientFunds: 'Insufficient funds',
    intrinsicGas: 'Intrinsic Gas too low',
    txTypeNotSupported: 'Unsupported transaction type',
    feeCapVeryHigh: 'Gas price too high',
    feeCapTooLow: 'Gas price too low',
    tipAboveFeeCap: 'Priority fee error',
    tipVeryHigh: 'Priority fee error',

    // confirm hw alert
    ledgerIsNotConnected: 'Ledger is not connected',
    openExpandView: 'Open Fluent expand view to connect',
    hwOpenApp:
      'Before clicking confirm, make sure the {{appName}} App is open.',

    // error page
    errorTile: 'Error',
    errorDes: 'hoops.something goes wrong...',
    routeError: 'Sorry! The page you’re looking for cannot be found.',
    errorCode: 'Error Code',
    feedBackCode: 'Copy code and feedback',
    fullNodeError: 'Unable to connect RPC node.',
    close: 'Close',
    reload: 'Reload',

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
    tokenNotableTitle: 'Notable token',
    tokenNotableDesc: 'Evaluated by ConfluxScan as a token of public interest.',
    tokenVerifiedTitle: 'Verified token',
    tokenVerifiedDesc:
      'This token’s contract address has been verified on ConfluxScan.',
    tokenUnverifiedTitle: 'Unverified token',
    tokenUnverifiedDesc:
      'This token’s contract is not verified on ConfluxScan. Please assess the risk yourself.',
    contractNotableTitle: 'Notable contract',
    contractNotableDesc:
      'This contract has been evaluated by ConfluxScan as a contract of public interest.',
    contractVerifiedTitle: 'Verified contract',
    contractVerifiedDesc: 'This contract has been verified on ConfluxScan.',
    contractUnverifiedTitle: 'Unverified contract',
    contractUnverifiedDesc:
      'This contract is not verified on ConfluxScan. Please assess the risk yourself before confirming.',

    // estimate changes
    estimateChanges: 'Estimated changes',
    estimateChangesTooltip:
      'Estimated changes are what might happen if you go through with this transaction. This is just a prediction, not a guarantee. ',
    unableEstimateChanges:
      'Unable to estimate asset changes.Review transaction details before confirming.',
    youSend: 'You send',
    youReceive: 'You receive',
    youMaximumSend: 'Maximum send',
    youMinimumReceive: 'Minimum receive',
    swapDetails: 'Swap details',
    swapDetailsTooltip:
      'Swap details are decoded from request parameters, not simulation results. Amounts and limits describe the request and do not guarantee actual spending or receipt. ',
  },
}

export default en

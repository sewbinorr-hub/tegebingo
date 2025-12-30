import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useBalance } from '@/contexts/BalanceContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Wallet, Phone, Building2, Check, Upload, Copy, MessageCircle, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { toast } from 'sonner';

type TabType = 'deposit' | 'withdraw';

const paymentMethods = [
  { 
    id: 'telebirr', 
    name: 'Telebirr', 
    icon: Phone,
    details: {
      phone: '0907633801',
      name: 'Tegene'
    }
  },
  { 
    id: 'bank', 
    name: 'Bank Transfer (CBE)', 
    icon: Building2,
    details: {
      bank: 'Commercial Bank of Ethiopia (CBE)',
      account: '1000604178669'
    }
  },
];

const quickAmounts = [100, 250, 500, 1000];

const Deposit = () => {
  const { balance, addDepositRequest, addWithdrawalRequest } = useBalance();
  const [tab, setTab] = useState<TabType>('deposit');
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('telebirr');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [withdrawalAccount, setWithdrawalAccount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedPayment = paymentMethods.find(m => m.id === selectedMethod);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setScreenshot(file);
      toast.success('Screenshot uploaded!');
    }
  };

  const handleDepositSubmit = async () => {
    const depositAmount = parseFloat(amount);
    if (!amount || depositAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (depositAmount < 10) {
      toast.error('Minimum deposit is 10 Birr');
      return;
    }

    if (!screenshot) {
      toast.error('Please upload a payment screenshot');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    addDepositRequest(depositAmount, selectedMethod === 'telebirr' ? 'Telebirr' : 'CBE Bank');
    toast.success('Deposit request submitted! Wait for approval.');
    setAmount('');
    setScreenshot(null);
    setIsSubmitting(false);
  };

  const handleWithdrawalSubmit = async () => {
    const withdrawAmount = parseFloat(amount);
    if (!amount || withdrawAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (withdrawAmount < 50) {
      toast.error('Minimum withdrawal is 50 Birr');
      return;
    }

    if (withdrawAmount > balance) {
      toast.error('Insufficient balance');
      return;
    }

    if (!withdrawalAccount.trim()) {
      toast.error('Please enter your account details');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const success = addWithdrawalRequest(
      withdrawAmount, 
      selectedMethod === 'telebirr' ? 'Telebirr' : 'CBE Bank',
      withdrawalAccount
    );
    
    if (success) {
      toast.success('Withdrawal request submitted!');
      setAmount('');
      setWithdrawalAccount('');
    } else {
      toast.error('Insufficient balance');
    }
    setIsSubmitting(false);
  };

  const openTelegram = () => {
    window.open('https://t.me/your_telegram_username', '_blank');
  };

  return (
    <Layout>
      <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/20 mb-3">
              <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            </div>
            <h1 className="font-display text-2xl sm:text-4xl text-primary mb-1">WALLET</h1>
            <p className="text-muted-foreground text-sm">Balance: <span className="text-primary font-display">{balance} Birr</span></p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setTab('deposit')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-display text-base sm:text-lg transition-all ${
                tab === 'deposit'
                  ? 'bg-green-500 text-white'
                  : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              <ArrowDownCircle className="w-5 h-5" />
              Deposit
            </button>
            <button
              onClick={() => setTab('withdraw')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-display text-base sm:text-lg transition-all ${
                tab === 'withdraw'
                  ? 'bg-orange-500 text-white'
                  : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              <ArrowUpCircle className="w-5 h-5" />
              Withdraw
            </button>
          </div>

          {/* Payment Methods */}
          <div className="game-card p-3 sm:p-4 mb-4">
            <h2 className="font-display text-lg sm:text-xl text-foreground mb-3">
              {tab === 'deposit' ? 'Payment Method' : 'Withdrawal Method'}
            </h2>
            
            <div className="flex gap-2">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-lg transition-all ${
                    selectedMethod === method.id
                      ? 'bg-primary/20 border-2 border-primary'
                      : 'bg-secondary border-2 border-transparent'
                  }`}
                >
                  <method.icon className={`w-6 h-6 ${selectedMethod === method.id ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className={`text-xs sm:text-sm font-medium ${selectedMethod === method.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {method.id === 'telebirr' ? 'Telebirr' : 'CBE'}
                  </span>
                  {selectedMethod === method.id && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Deposit Section */}
          {tab === 'deposit' && (
            <>
              {/* Payment Details */}
              <div className="game-card p-3 sm:p-4 mb-4">
                <h2 className="font-display text-lg text-foreground mb-3">Send Payment To</h2>
                
                {selectedMethod === 'telebirr' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Phone</p>
                        <p className="text-lg font-display text-foreground">0907633801</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => copyToClipboard('0907633801', 'Phone')}
                        className="h-8 px-2"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Name</p>
                        <p className="text-lg font-display text-foreground">Tegene</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedMethod === 'bank' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Bank</p>
                        <p className="text-lg font-display text-foreground">CBE</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Account</p>
                        <p className="text-lg font-display text-foreground">1000604178669</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => copyToClipboard('1000604178669', 'Account')}
                        className="h-8 px-2"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Amount */}
              <div className="game-card p-3 sm:p-4 mb-4">
                <h2 className="font-display text-lg text-foreground mb-3">Amount (Birr)</h2>
                
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {quickAmounts.map((quickAmount) => (
                    <button
                      key={quickAmount}
                      onClick={() => setAmount(quickAmount.toString())}
                      className={`py-2 rounded-lg font-display text-sm sm:text-base transition-all ${
                        amount === quickAmount.toString()
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {quickAmount}
                    </button>
                  ))}
                </div>

                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="h-12 text-lg font-display bg-secondary border-border"
                />
              </div>

              {/* Screenshot Upload */}
              <div className="game-card p-3 sm:p-4 mb-4">
                <h2 className="font-display text-lg text-foreground mb-3">Payment Screenshot</h2>
                
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border rounded-lg cursor-pointer bg-secondary hover:bg-secondary/80 transition-colors">
                  <div className="flex flex-col items-center">
                    <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                    {screenshot ? (
                      <p className="text-sm text-primary font-medium truncate max-w-[200px]">{screenshot.name}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground">Tap to upload</p>
                    )}
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              <Button
                onClick={handleDepositSubmit}
                disabled={isSubmitting || !amount || !screenshot}
                className="w-full h-12 text-base font-display bg-green-500 hover:bg-green-600 text-white mb-3"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Deposit Request'}
              </Button>
            </>
          )}

          {/* Withdrawal Section */}
          {tab === 'withdraw' && (
            <>
              {/* Amount */}
              <div className="game-card p-3 sm:p-4 mb-4">
                <h2 className="font-display text-lg text-foreground mb-3">Amount (Birr)</h2>
                
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[50, 100, 250, 500].map((quickAmount) => (
                    <button
                      key={quickAmount}
                      onClick={() => setAmount(quickAmount.toString())}
                      disabled={quickAmount > balance}
                      className={`py-2 rounded-lg font-display text-sm sm:text-base transition-all ${
                        amount === quickAmount.toString()
                          ? 'bg-orange-500 text-white'
                          : quickAmount > balance
                          ? 'bg-muted text-muted-foreground cursor-not-allowed'
                          : 'bg-secondary text-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {quickAmount}
                    </button>
                  ))}
                </div>

                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="h-12 text-lg font-display bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground mt-2">Min: 50 Birr • Available: {balance} Birr</p>
              </div>

              {/* Account Details */}
              <div className="game-card p-3 sm:p-4 mb-4">
                <h2 className="font-display text-lg text-foreground mb-3">
                  Your {selectedMethod === 'telebirr' ? 'Phone Number' : 'Account Number'}
                </h2>
                
                <Input
                  type="text"
                  value={withdrawalAccount}
                  onChange={(e) => setWithdrawalAccount(e.target.value)}
                  placeholder={selectedMethod === 'telebirr' ? 'e.g. 0912345678' : 'Your CBE account number'}
                  className="h-12 text-lg font-display bg-secondary border-border"
                />
              </div>

              <Button
                onClick={handleWithdrawalSubmit}
                disabled={isSubmitting || !amount || !withdrawalAccount}
                className="w-full h-12 text-base font-display bg-orange-500 hover:bg-orange-600 text-white mb-3"
              >
                {isSubmitting ? 'Submitting...' : 'Request Withdrawal'}
              </Button>
            </>
          )}

          {/* Telegram Support */}
          <Button
            onClick={openTelegram}
            variant="outline"
            className="w-full h-12 text-base flex items-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Contact Support
          </Button>

          <p className="text-center text-muted-foreground text-xs mt-3">
            {tab === 'deposit' 
              ? 'Deposits approved within 1-24 hours' 
              : 'Withdrawals processed within 24-48 hours'}
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Deposit;

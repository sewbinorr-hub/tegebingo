import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Mail, Phone, Shield, Bell, LogOut, Edit2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { useTelegram } from '@/contexts/TelegramContext';

const Profile = () => {
  const { user, phoneNumber, isTelegram, requestPhoneNumber } = useTelegram();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Player One',
    email: 'player@example.com',
    phone: '+251 912 345 678',
  });

  // Update profile when Telegram user data is available
  useEffect(() => {
    if (user) {
      const fullName = user.last_name 
        ? `${user.first_name} ${user.last_name}` 
        : user.first_name;
      setProfile(prev => ({
        ...prev,
        name: fullName,
      }));
    }
  }, [user]);

  // Update phone number when available
  useEffect(() => {
    if (phoneNumber) {
      setProfile(prev => ({
        ...prev,
        phone: phoneNumber,
      }));
    }
  }, [phoneNumber]);

  const handleRequestPhone = () => {
    requestPhoneNumber((phone) => {
      if (phone) {
        setProfile(prev => ({ ...prev, phone }));
        toast.success('Phone number loaded from Telegram!');
      } else {
        toast.info('Phone number not available. Please try again or enter manually.');
      }
    });
  };
  const [notifications, setNotifications] = useState({
    wins: true,
    promotions: false,
    updates: true,
  });

  const handleSave = () => {
    toast.success('Profile updated successfully!');
    setIsEditing(false);
  };

  return (
    <Layout>
      <div className="min-h-screen py-6 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
              <User className="w-10 h-10 text-primary" />
            </div>
            <h1 className="font-display text-4xl md:text-5xl text-primary mb-2">MY PROFILE</h1>
            <p className="text-muted-foreground">Manage your account settings</p>
          </div>

          {/* Profile Info */}
          <div className="game-card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl text-foreground">Account Info</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="text-primary hover:text-primary/80"
              >
                {isEditing ? (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </>
                ) : (
                  <>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    disabled={!isEditing}
                    className="pl-10 bg-secondary border-border"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    disabled={!isEditing}
                    className="pl-10 bg-secondary border-border"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Phone</label>
                <div className="relative flex gap-2">
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      disabled={!isEditing}
                      className="pl-10 bg-secondary border-border"
                      placeholder={isTelegram && !phoneNumber ? "Click button to share from Telegram" : "Phone number"}
                    />
                  </div>
                  {isTelegram && !phoneNumber && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRequestPhone}
                      className="whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4 mr-1" />
                      Get from Telegram
                    </Button>
                  )}
                </div>
                {isTelegram && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {phoneNumber ? 'Phone number loaded from Telegram' : 'Request access to get your phone number from Telegram'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="game-card mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-primary" />
              <h2 className="font-display text-2xl text-foreground">Notifications</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground">Win Alerts</div>
                  <div className="text-sm text-muted-foreground">Get notified when you win</div>
                </div>
                <Switch
                  checked={notifications.wins}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, wins: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground">Promotions</div>
                  <div className="text-sm text-muted-foreground">Receive bonus offers</div>
                </div>
                <Switch
                  checked={notifications.promotions}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, promotions: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground">Game Updates</div>
                  <div className="text-sm text-muted-foreground">New features and improvements</div>
                </div>
                <Switch
                  checked={notifications.updates}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, updates: checked })}
                />
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="game-card mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-display text-2xl text-foreground">Security</h2>
            </div>

            <Button variant="outline" className="w-full justify-start text-foreground border-border hover:bg-secondary">
              Change Password
            </Button>
          </div>

          {/* Logout */}
          <Button
            variant="destructive"
            className="w-full h-12 font-display text-lg"
            onClick={() => toast.info('Logout functionality coming soon')}
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;

import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR, getEffectivePrice } from '../lib/format';
import type { Order } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { SeoMeta } from '../components/ui/SeoMeta';

type AccountTab = 'profile' | 'addresses' | 'orders' | 'wishlist';

export function AccountPage() {
  const {
    user,
    loginCustomer,
    signupCustomer,
    logoutCustomer,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
  } = useAuth();
  const { orders, products } = useStore();
  const { productIds, removeFromWishlist } = useWishlist();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [tab, setTab] = useState<AccountTab>('profile');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Auth inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Profile edit
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profileMobile, setProfileMobile] = useState(user?.mobile ?? '');

  // Address add
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  if (!user) {
    const handleAuth = (e: FormEvent) => {
      e.preventDefault();
      if (authMode === 'login') {
        const res = loginCustomer(email, password);
        if (!res.ok) {
          setAuthError(res.message);
          return;
        }
        setAuthError('');
        showToast(res.message);
      } else {
        if (!name.trim() || !email.trim() || !mobile.trim() || password.length < 4) {
          setAuthError('Complete all fields (password min 4 characters).');
          return;
        }
        const res = signupCustomer(name, email, mobile, password);
        if (!res.ok) {
          setAuthError(res.message);
          return;
        }
        setAuthError('');
        showToast(res.message);
      }
    };

    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6 md:py-20">
        <SeoMeta title="My Account" />
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-7 sm:p-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
            SEASONLY Member
          </p>
          <h1 className="mt-1 font-[Manrope] text-2xl font-bold text-[#171717]">
            {authMode === 'login' ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="mt-1.5 text-xs text-[#6E6C67]">
            Demo local authentication (ready to swap for Supabase Auth).
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-sm bg-[#EEEEEC] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`rounded-sm py-2 transition-colors ${
                authMode === 'login' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#6E6C67]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setAuthError('');
              }}
              className={`rounded-sm py-2 transition-colors ${
                authMode === 'signup' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#6E6C67]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="mt-5 space-y-3.5">
            {authMode === 'signup' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#303030]">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#303030]">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9820145678"
                    className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#303030]">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.mehta@example.com"
                className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#303030]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
              />
            </div>

            {authError && <p className="text-xs text-red-600">{authError}</p>}

            <button
              type="submit"
              className="w-full rounded-sm bg-[#171717] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2d2d2d]"
            >
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {authMode === 'login' && (
            <div className="mt-5 rounded-sm bg-[#F5F3EE] p-3.5 text-xs text-[#303030]">
              <p className="font-semibold text-[#171717]">Quick Demo Customer Account</p>
              <p className="mt-0.5 text-[#6E6C67]">
                aarav.mehta@example.com / demo-seasonly
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail('aarav.mehta@example.com');
                  setPassword('demo-seasonly');
                  const res = loginCustomer('aarav.mehta@example.com', 'demo-seasonly');
                  if (res.ok) showToast(res.message);
                }}
                className="mt-2 font-semibold text-[#171717] underline underline-offset-4"
              >
                Fill &amp; sign in as Aarav (Demo)
              </button>
            </div>
          )}

          <div className="mt-5 border-t border-[#EEEEEC] pt-4 text-center">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-[#6E6C67] hover:text-[#171717]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Store Admin Portal →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) => o.userId === user.id || o.customer.email.toLowerCase() === user.email.toLowerCase()
  );
  const wishlistProducts = productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: profileName.trim() || user.name,
      mobile: profileMobile.trim() || user.mobile,
    });
    showToast('Profile updated.');
  };

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim() || !addrState.trim() || !addrPin.trim()) {
      showToast('Complete all address fields.', 'error');
      return;
    }
    addAddress({
      label: addrLabel.trim() || 'Home',
      fullName: user.name,
      mobile: user.mobile,
      addressLine: addrLine.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pinCode: addrPin.trim(),
      isDefault: user.addresses.length === 0,
    });
    setAddrLine('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
    showToast('Address saved.');
  };

  const tabs: { id: AccountTab; label: string; icon: typeof User }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: `Orders (${userOrders.length})`, icon: Package },
    { id: 'addresses', label: `Addresses (${user.addresses.length})`, icon: MapPin },
    { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
  ];

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title="My Account" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E2DC] pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
            Member Account
          </p>
          <h1 className="mt-1 font-[Manrope] text-3xl font-bold text-[#171717]">
            Hello, {user.name}
          </h1>
          <p className="text-sm text-[#6E6C67]">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutCustomer();
            showToast('Signed out.', 'info');
          }}
          className="inline-flex items-center gap-2 rounded-sm border border-[#171717] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col no-scrollbar">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    if (t.id === 'profile') {
                      setProfileName(user.name);
                      setProfileMobile(user.mobile);
                    }
                  }}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-sm px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    tab === t.id
                      ? 'bg-[#171717] text-[#FAF9F6]'
                      : 'border border-[#E5E2DC] bg-white text-[#303030] hover:border-[#171717]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-sm border border-[#E5E2DC] bg-white p-6"
            >
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
                Profile Details
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#303030]">Full Name</label>
                  <input
                    type="text"
                    value={profileName || user.name}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#303030]">Mobile</label>
                  <input
                    type="tel"
                    value={profileMobile || user.mobile}
                    onChange={(e) => setProfileMobile(e.target.value)}
                    className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#303030]">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full rounded-sm border border-[#E5E2DC] bg-[#F3F1EC] px-3.5 py-2.5 text-sm text-[#6E6C67]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
              >
                Save Changes
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {userOrders.length === 0 ? (
                <div className="rounded-sm border border-dashed border-[#D5D2CA] bg-white p-12 text-center text-sm text-[#6E6C67]">
                  You have not placed any orders yet.
                </div>
              ) : (
                userOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-sm border border-[#E5E2DC] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEEEC] pb-3">
                      <div>
                        <p className="text-sm font-bold text-[#171717]">{order.orderNumber}</p>
                        <p className="text-xs text-[#6E6C67]">
                          Placed {formatDate(order.createdAt)} · {order.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-[#EDE4D6] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#171717]">
                          {order.status}
                        </span>
                        <span className="text-sm font-bold text-[#171717]">
                          {formatINR(order.total)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {order.items.slice(0, 3).map((item, i) => (
                          <img
                            key={i}
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-11 rounded-sm bg-[#EEEEEC] object-cover"
                          />
                        ))}
                        <span className="text-xs text-[#6E6C67]">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                        className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] underline underline-offset-4"
                      >
                        {selectedOrder?.id === order.id ? 'Hide details' : 'Order details'}
                      </button>
                    </div>

                    {selectedOrder?.id === order.id && (
                      <div className="mt-4 space-y-2 border-t border-[#EEEEEC] pt-4 text-xs text-[#303030]">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {item.quantity} × {item.name} ({item.size}, {item.colorName})
                            </span>
                            <span className="font-medium">{formatINR(item.unitPrice * item.quantity)}</span>
                          </div>
                        ))}
                        <p className="pt-2 text-[#6E6C67]">
                          Delivering to: {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {user.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-sm border bg-white p-5 ${
                      addr.isDefault ? 'border-[#171717]' : 'border-[#E5E2DC]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                          <Check className="h-3 w-3" /> Default
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#303030]">{addr.addressLine}</p>
                    <p className="text-xs text-[#6E6C67]">
                      {addr.city}, {addr.state} – {addr.pinCode}
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-xs">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-medium text-[#171717] underline underline-offset-4"
                        >
                          Set default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="inline-flex items-center gap-1 text-[#8E8C86] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="rounded-sm border border-[#E5E2DC] bg-white p-6"
              >
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
                  <Plus className="h-4 w-4" /> Add New Address
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Label (Home / Office)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    placeholder="PIN Code"
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    className="rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    placeholder="Street Address, Flat / Building"
                    value={addrLine}
                    onChange={(e) => setAddrLine(e.target.value)}
                    className="rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm outline-none focus:border-[#171717] sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    className="rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm outline-none focus:border-[#171717]"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-4 rounded-sm bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {wishlistProducts.length === 0 ? (
                <div className="col-span-full rounded-sm border border-dashed border-[#D5D2CA] bg-white p-12 text-center text-sm text-[#6E6C67]">
                  No items saved yet.
                </div>
              ) : (
                wishlistProducts.map((p) => (
                  <div key={p.id} className="rounded-sm border border-[#E5E2DC] bg-white p-3">
                    <Link to={`/product/${p.slug}`}>
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="aspect-[3/4] w-full rounded-sm object-cover"
                      />
                    </Link>
                    <p className="mt-2 truncate text-xs font-semibold text-[#171717]">{p.name}</p>
                    <p className="text-xs text-[#6E6C67]">{formatINR(getEffectivePrice(p))}</p>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(p.id)}
                      className="mt-2 text-[11px] text-[#8E8C86] underline hover:text-[#171717]"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, DollarSign, Plus, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from '../store/useToastStore';
import { apiClient } from '../services/apiClient';
import { KpiCard } from './superadmin/KpiCard';
import { CreateTenantModal } from './superadmin/CreateTenantModal';
import { ManageOwnerModal } from './superadmin/ManageOwnerModal';
import { ManageSubscriptionModal } from './superadmin/ManageSubscriptionModal';
import { SuperAdminMobileNav, SuperAdminSidebar } from './superadmin/SuperAdminNav';
import { RestaurantsTable } from './superadmin/RestaurantsTable';
import { OwnersTable } from './superadmin/OwnersTable';

export const SuperAdminDashboard: React.FC = () => {
  const { currentUser, logout, lockTerminal } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'RESTAURANTS' | 'OWNERS'>('RESTAURANTS');
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [owners, setOwners] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [selectedRestaurant, setSelectedRestaurant] = useState<any | null>(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState<any | null>(null);
  const [isManageOwnerModalOpen, setIsManageOwnerModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFormData, setNewFormData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'RESTAURANTS') {
        setRestaurants(await apiClient.get('/tenant/restaurants'));
      } else {
        setOwners(await apiClient.get('/tenant/owners'));
      }
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [activeTab]);

  const openManageModal = (rest: any) => {
    setSelectedRestaurant({
      ...rest,
      subscriptionPlan: rest.subscriptionPlan || 'TRIAL',
      subscriptionPrice: rest.subscriptionPrice || 0,
      subscriptionExpiry: rest.subscriptionExpiry ? rest.subscriptionExpiry.split('T')[0] : '',
      subscriptionStatus: rest.subscriptionStatus || 'ACTIVE',
    });
    setIsManageModalOpen(true);
  };

  const handleUpdateSubscription = async () => {
    if (!selectedRestaurant) return;
    try {
      const res = await apiClient.put(`/tenant/restaurants/${selectedRestaurant.id}/subscription`, selectedRestaurant);
      setRestaurants((prev) => prev.map((r) => (r.id === selectedRestaurant.id ? res : r)));
      setIsManageModalOpen(false);
    } catch (e) {
      console.error('Failed to update subscription', e);
    }
  };

  const handleOwnerUpdate = async () => {
    setIsSaving(true);
    try {
      const payload: any = {};
      if (newFormData.name) payload.name = newFormData.name;
      if (newFormData.username) payload.username = newFormData.username;
      if (newFormData.password) payload.password = newFormData.password;
      if (newFormData.isActive !== undefined) payload.isActive = newFormData.isActive;

      await apiClient.put(`/tenant/owners/${selectedOwner.id}`, payload);
      toast.success('Owner profile updated!');
      setIsManageOwnerModalOpen(false);
      void fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Error updating owner');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreate = async () => {
    try {
      if (activeTab === 'RESTAURANTS') {
        await apiClient.post('/tenant/restaurants', {
          name: newFormData.name,
          address: newFormData.address,
          phone: newFormData.phone,
          ownerId: newFormData.ownerId,
        });
      } else {
        await apiClient.post('/tenant/owners', {
          name: newFormData.name,
          username: newFormData.username,
          password: newFormData.password,
        });
      }
      setIsAddModalOpen(false);
      setNewFormData({});
      void fetchData();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Failed to create');
      console.error('Failed to create', e);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-carbon-lines text-kv-dark font-sans selection:bg-kv-primary selection:text-white overflow-hidden transition-colors duration-300 p-0 md:py-4 md:pr-4 gap-0 md:gap-4 relative bg-[#0d212b]">
      <SuperAdminSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        currentUser={currentUser}
        onLock={lockTerminal}
        onLogout={logout}
      />

      <main className="flex-1 flex flex-col relative md:rounded-[24px] shadow-2xl border-0 md:border md:border-white/10 overflow-hidden h-full z-10 bg-[linear-gradient(135deg,#ecfccb,#ede9fe_35%,#e0f2fe_65%,#ecfccb)] transition-colors duration-300 text-slate-800">
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 xl:px-6 xl:pt-6 xl:pb-6 pb-28 space-y-4 no-scrollbar">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2 sm:mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
                {activeTab === 'RESTAURANTS' ? 'Enrolled Restaurants' : 'Platform Owners'}
              </h1>
              <p className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-500 mt-1 uppercase tracking-wider">
                Super Admin Panel
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full lg:w-auto pb-1 -mx-1 px-1">
              <button
                onClick={fetchData}
                className="p-2 sm:p-2.5 bg-white/70 backdrop-blur-xl border border-white/60 rounded-xl hover:bg-white transition-colors cursor-pointer text-slate-500 shadow-sm shrink-0"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => {
                  setNewFormData(activeTab === 'RESTAURANTS' && owners.length > 0 ? { ownerId: owners[0].id } : {});
                  setIsAddModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 sm:px-5 sm:py-2.5 bg-[#b5ef85] hover:bg-[#a2db74] text-[#0d212b] font-extrabold rounded-xl shadow-sm transition-transform active:scale-95 cursor-pointer text-xs sm:text-sm border border-[#b5ef85]/50 shrink-0"
              >
                <Plus className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" strokeWidth={3} />{' '}
                <span className="hidden sm:inline">Add</span> {activeTab === 'RESTAURANTS' ? 'Restaurant' : 'Owner'}
              </button>
            </div>
          </div>

          {activeTab === 'RESTAURANTS' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-4 sm:mb-8">
              <KpiCard
                label="Total Active"
                value={`${restaurants.filter((r) => r.subscriptionStatus === 'ACTIVE').length}`}
                sub="Running on network"
                icon={<Activity className="h-5 w-5 sm:h-6 sm:w-6" />}
                color="text-emerald-600"
              />
              <KpiCard
                label="Monthly MRR"
                value={`₹${restaurants.reduce((acc, r) => acc + (r.subscriptionPrice || 0), 0)}`}
                sub="Expected revenue"
                icon={<DollarSign className="h-5 w-5 sm:h-6 sm:w-6" />}
                color="text-blue-600"
              />
              <KpiCard
                label="Expired / Disabled"
                value={`${restaurants.filter((r) => r.subscriptionStatus !== 'ACTIVE').length}`}
                sub="Accounts locked"
                icon={<AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6" />}
                color="text-rose-600"
              />
            </div>
          )}

          <div className="md:hidden flex bg-white/70 backdrop-blur-xl rounded-xl p-1 border border-white/60 w-full shadow-sm overflow-x-auto no-scrollbar shrink-0 relative mb-4">
            {(['RESTAURANTS', 'OWNERS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative flex-1 px-4 py-2 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap z-10 ${
                  activeTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="superAdminTabsMobile"
                    className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm -z-10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                {tab === 'RESTAURANTS' ? '🏢 Restaurants' : '🧑‍💼 Owners'}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800" />
            </div>
          ) : activeTab === 'RESTAURANTS' ? (
            <RestaurantsTable restaurants={restaurants} onManage={openManageModal} />
          ) : (
            <OwnersTable
              owners={owners}
              onManage={(owner) => {
                setSelectedOwner(owner);
                setNewFormData({ name: owner.name, username: owner.username, isActive: owner.isActive });
                setIsManageOwnerModalOpen(true);
              }}
            />
          )}
        </div>
      </main>

      <SuperAdminMobileNav activeTab={activeTab} onTabChange={setActiveTab} onLock={lockTerminal} onLogout={logout} />

      <ManageSubscriptionModal
        open={isManageModalOpen}
        restaurant={selectedRestaurant}
        onChange={setSelectedRestaurant}
        onClose={() => setIsManageModalOpen(false)}
        onSave={handleUpdateSubscription}
      />

      <CreateTenantModal
        open={isAddModalOpen}
        activeTab={activeTab}
        owners={owners}
        formData={newFormData}
        onChange={setNewFormData}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreate}
      />

      <ManageOwnerModal
        open={isManageOwnerModalOpen}
        owner={selectedOwner}
        formData={newFormData}
        isSaving={isSaving}
        onChange={setNewFormData}
        onClose={() => setIsManageOwnerModalOpen(false)}
        onSave={handleOwnerUpdate}
      />
    </div>
  );
};

export type Entity =
  | 'MERCHANT'
  | 'RIDER'
  | 'CONSUMER'
  | 'LOGISTICS'
  | 'PICKUP_STATION'
  | 'ADMIN';

export type AccountRole =
  | 'MERCHANT_OWNER'
  | 'MERCHANT_MANAGER'
  | 'MERCHANT_OPERATIONS'
  | 'MERCHANT_FINANCE'
  | 'MERCHANT_STAFF'
  | 'RIDER_INDEPENDENT'
  | 'RIDER_COMPANY'
  | 'CONSUMER'
  | 'LOGISTICS_OWNER'
  | 'LOGISTICS_DISPATCHER'
  | 'LOGISTICS_FINANCE'
  | 'LOGISTICS_STAFF'
  | 'STATION_OWNER'
  | 'STATION_OPERATOR'
  | 'STATION_STAFF'
  | 'ADMIN';

export type Permission =
  | 'merchant.dashboard.view'
  | 'merchant.orders.view'
  | 'merchant.orders.create'
  | 'merchant.wallet.view'
  | 'merchant.settlements.view'
  | 'merchant.staff.manage'
  | 'merchant.settings.manage'
  | 'rider.jobs.view'
  | 'rider.delivery.manage'
  | 'rider.earnings.view'
  | 'rider.withdrawals.manage'
  | 'rider.profile.manage'
  | 'consumer.home.view'
  | 'consumer.orders.view'
  | 'consumer.orders.create'
  | 'consumer.tracking.view'
  | 'consumer.wallet.view'
  | 'consumer.profile.manage'
  | 'logistics.dashboard.view'
  | 'logistics.fleet.view'
  | 'logistics.fleet.manage'
  | 'logistics.dispatch.view'
  | 'logistics.dispatch.manage'
  | 'logistics.riders.view'
  | 'logistics.settlements.view'
  | 'logistics.settings.manage'
  | 'station.dashboard.view'
  | 'station.parcels.view'
  | 'station.parcels.receive'
  | 'station.parcels.release'
  | 'station.settlements.view'
  | 'station.settings.manage'
  | 'admin.dashboard.view'
  | 'admin.users.view'
  | 'admin.organizations.view'
  | 'admin.orders.view'
  | 'admin.finance.view'
  | 'admin.settings.manage';

export type RoleDefinition = {
  id: AccountRole;
  label: string;
  shortLabel: string;
  entity: Entity;
  description: string;
  permissions: readonly Permission[];
};

export type SectionDefinition = {
  key: string;
  title: string;
  description: string;
  permission: Permission;
};

export type EntityGroup = {
  entity: Entity;
  label: string;
  roles: readonly AccountRole[];
};

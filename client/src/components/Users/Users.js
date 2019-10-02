import React from 'react';
import { Typography } from 'antd';
import UsersTable from '../UsersTable/UsersTable';
import UsersModal from '../UsersModal/UsersModal';

const { Title } = Typography;

const Users = () => {
  return (
    <div>
      <Title level={3}>User Management</Title>
      <UsersModal />
      <UsersTable />
    </div>
  );
};

export default Users;
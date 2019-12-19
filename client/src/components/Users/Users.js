import React from 'react';
import UsersTable from '../UsersTable/UsersTable';
import UsersModal from '../UsersModal/UsersModal';

const Users = () => {
  return (
    <>
      <UsersModal />
      <UsersTable />
    </>
  );
};

export default Users;
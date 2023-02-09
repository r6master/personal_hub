export const COLUMNS = [
    {
        id: 'first_name',
        label: 'User',
        minWidth: 300,
        maxWidth: 300,
        width: '15%',
        align: 'left',
    },
    {
        id: 'time_access',
        label: 'Last Activity',
        minWidth: 250,
        maxWidth: 250,
        width: '15%',
        align: 'left',
    },
    {
        id: 'company_name',
        label: 'Company',
        maxWidth: 150,
        minWidth: 150,
        align: 'left',
    },
    {
        id: 'status',
        label: 'Status',
        maxWidth: 150,
        minWidth: 150,
        align: 'left',
    },
    {
        id: 'role_name',
        label: 'Role',
        maxWidth: 150,
        minWidth: 150,
        align: 'left',
    },
    {
        id: '',
        label: '',
        maxWidth: 100,
        minWidth: 100,
        align: 'center',
    },
];

export const ASC = 'asc';
export const DESC = 'desc';    
export const userStatus = [
    { type: 'all', name: 'All' },
    { type: 'active', name: 'Active' },
    { type: 'suspended', name: 'Suspended' },
    { type: 'not authorized', name: 'Not Authorized' },
];
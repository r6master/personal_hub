export const CONTENT_TYPE = [
    { type: 'pdf', name: 'PDF' },
    { type: 'model', name: '3D' },
    { type: 'image', name: 'Image' },
    { type: 'video', name: 'Video' },
    { type: 'bundle', name: 'Bundle' },
    { type: 'note', name: 'Note' },
];

export const COLUMNS_CONTENT = [
    {
        name: 'title',
        label: 'Name',
        // flex: 1,
        textAlign: 'left',
        width: '50%'
    },
    {
        name: 'company_name',
        label: 'Company',
        // width: 120,
        textAlign: 'center',
        width: '20%'
    },
    {
        name: 'owner',
        label: 'Owner',
        // width: 50,
        width: '10%'
    },
    {
        name: 'time_created',
        label: 'Uploaded',
        // width: 90,
        textAlign: 'center',
        width: '10%'
    },
    {
        name: 'size',
        label: 'Size',
        // width: 76,
        textAlign: 'center',
        width: '10%'
    },
    {
        name:  'more_option',
        label: '',
        width: 24,
    },
];

export const COLUMNS_CONTENT_DEFAULT = [
    'title', 'company_name', 'owner', 'time_created', 'size', 'more_option'
];

export const COLUMNS_CONTENT_DEFAULT_MOBILE =  [
    'title', 'company_name', 'owner', 'more_option'
];
export const CONTENT_TYPE = [
    { type: 'pdf', name: 'PDF' },
    { type: 'model', name: '3D Model' },
    { type: 'image', name: 'Image' },
    { type: 'video', name: 'Video' },
    { type: 'bundle', name: 'Bundle' },
];

export const COLUMN_LIST = [
    {
        id: 'title',
        label: 'Title',
        minWidth: 131,
        width: '27%',
        align: 'left',
    },
    {
        id: 'company',
        label: 'Company',
        minWidth: 80,
        width: '23%',
        align: 'left',
    },
    {
        id: 'owner',
        label: 'Owner',
        minWidth: 40,
        width: '15%',
        align: 'center',
    },
    {
        id: 'time_created',
        label: 'Uploaded at',
        minWidth: 73,
        width: '15%',
        align: 'left',
    },
    {
        id: 'size',
        label: 'Size',
        minWidth: 131,
        width: '15%',
        align: 'left',
    },
];

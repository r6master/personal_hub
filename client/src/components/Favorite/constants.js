export const ALL = 3
export const AVAILABLE = 2
export const IN_SPACE = 1
export const NOT_AVAILABLE = 0

export const FAVORITE_FILTER_OPTIONS = [
    {
        name:'Show All',
        value:null
    },
    {
        name:'Available',
        value: 2
    },
    {
        name:'In Space',
        value: 1
    },
    {
        name:'Not Available',
        value: 0
    },
]

export const TABLE_COLUMNS = [
    {
        id: 'info',
        label:'Info',
         width: '40%',
        align: 'left',
    },
    {
        id: 'department',
        label:'Department',
         width: '25%',
        align: 'left',
        
    },
    {
        id: 'status',
        label:'Status',
         width: '20%',
        align: 'left',
        
    },
    {
        id: 'call_button',
        label:'',
         width: '10%',
        align: 'center',
    },
    {
        id: 'more_option',
        label:' ',
        width: '5%',
        // minWidth: 24,
        align:'center'
    },
]

export const TABLE_COLUMNS_MOBILE = [
    {
        id: 'info',
        label:'Info',
         width: '55%',
        //  minWidth:100,
        align: 'left',
    },
    // {
    //     id: 'status',
    //     label:'Status',
    //      width: '40%',
    //     align: 'left',
        
    // },
    {
        id: 'call_button',
        label:'',
         width: '10%',
        align: 'center',
    },
    {
        id: 'more_option',
        label:' ',
        width: '5%',
        // minWidth: 24,
        align:'center'
    },
]

export const STATUS_COLOR = (availability) => {
    switch (availability) {
        case 0:
            return '#aab2bd';

        case 1:
            return '#E9573f';

        case 2:
            return '#8cc152';

        default:
            return ;
    }
}
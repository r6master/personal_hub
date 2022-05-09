import { Avatar, Tooltip } from 'antd';
import React from 'react';
import numberFormatter from '../../utils/numberFormatter';
import styles from './ARCList.module.css';
const columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };

// export const createColumns = renderCreator => {
//     return [
//         {
//             title: 'TITLE',
//             field: 'title',
//             cellStyle: {
//                 ...columnStyle,
//                 textOverflow: 'ellipsis',
//                 minWidth: 350,
//                 maxWidth: 350,
//             },
//         },
//         {
//             title: 'DESCRIPTION',
//             field: 'description',
//             cellStyle: {
//                 ...columnStyle,
//                 textOverflow: 'ellipsis',
//                 minWidth: 150,
//                 maxWidth: 150,
//             },
//             searchable: false,
//         },

//         {
//             title: 'CREATOR',
//             render: ({ first_name, last_name, profile_url }) =>
//                 renderCreator({ first_name, last_name, profile_url }),
//             // render: ({ first_name, last_name, profile_url }) =>
//             //     profile_url ? (
//             //         <Tooltip title={`${first_name} ${last_name}`}>
//             //             <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
//             //         </Tooltip>
//             //     ) : (
//             //         <Tooltip title={`${first_name} ${last_name}`}>
//             //             <Avatar className={styles.Avatar} size={24}>
//             //                 {first_name[0].toUpperCase()}
//             //                 {last_name[0].toUpperCase()}
//             //             </Avatar>
//             //         </Tooltip>
//             //     ),
//             headerStyle: { textAlign: 'center' },
//             cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
//             searchable: false,
//         },
//         {
//             title: 'DOWNLOADS',
//             render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
//             headerStyle: { textAlign: 'center' },
//             cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
//             searchable: false,
//         },
//         {
//             title: 'LIKES',
//             render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
//             headerStyle: { textAlign: 'center' },
//             cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
//             searchable: false,
//         },
//         {
//             title: 'COMMENTS',
//             render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
//             headerStyle: { textAlign: 'center' },
//             cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
//             searchable: false,
//         },
//     ];
// };

export const ARC_COLUMNS = [
    {
        title: 'TITLE',
        field: 'title',
        cellStyle: {
            ...columnStyle,
            textOverflow: 'ellipsis',
            minWidth: 350,
            maxWidth: 350,
        },
    },
    {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
            ...columnStyle,
            textOverflow: 'ellipsis',
            minWidth: 150,
            maxWidth: 150,
        },
        searchable: false,
    },

    {
        title: 'CREATOR',
        render: ({ first_name, last_name, profile_url }) =>
            profile_url ? (
                <Tooltip title={`${first_name} ${last_name}`}>
                    <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
                </Tooltip>
            ) : (
                <Tooltip title={`${first_name} ${last_name}`}>
                    <Avatar className={styles.Avatar} size={24}>
                        {first_name[0].toUpperCase()}
                        {last_name[0].toUpperCase()}
                    </Avatar>
                </Tooltip>
            ),
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'DOWNLOADS',
        render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'LIKES',
        render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'COMMENTS',
        render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
];

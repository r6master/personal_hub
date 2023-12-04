import React from 'react';
import TableLayout from '../Common/ETC/TableLayout';
import { TABLE_COLUMNS } from './constants';

function PartnersTable({pageParam}) {
    return (
        <TableLayout
                columns={TABLE_COLUMNS}
                // selectedRow={selectedRow}
                pageParam={pageParam}
                // handleChangePage={handleChangePage}
                // dataSet={spaceList}
                // onRowClick={handleRowClick}
                // renderContent={renderSpaceTableContent}
            />
    );
}

export default PartnersTable;
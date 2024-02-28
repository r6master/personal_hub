import * as React from 'react';
import Pagination from './Pagination';
import Empty from '../Icon/Empty';
import { extractStyleFromColumnSettings } from '../../../utils/custom'
import '../Common.css';

const Table = props => {
    const { columns, rows, selectedRow, onRowClick, pageParam, onChangePage } = props;
    
    const renderHeader = () => {
        return columns.map(column => {
            return (
                <label
                    key={column.name}
                    className="TextBoldGrey"
                    style={extractStyleFromColumnSettings(column)}
                >{column.label}
                </label>
            );
        });
    };

    const renderEmptyRow = () => {
        return (
            <div className="EmptyRow" key='empty-row'>
                <Empty color={'#313E5D'} />
                <label className='TextDark'>There is no matched data</label>
            </div>   
        )
    }

    const renderRow = () => {
        const tableRow = rows.map(row => {
            return (
                <div className={row.data.id === selectedRow?.id ? 'Row Selected' : 'Row'}
                    key={row.data.id} 
                    onClick={()=>handleRowClick(row.data)}
                >
                    {row.dom}
                </div>
            );
        });
        return tableRow;
    };

    const handleRowClick = (data) => {
        onRowClick(data);
    }

    return (
        <div className="TableLayout">
            <div className="TableBox">
                <div className="Header">{renderHeader()}</div>
                <div className="Body">
                    {pageParam.totalCount ? renderRow() : renderEmptyRow()}
                </div>
            </div>

            <div className="Pagination">
                {pageParam.totalPage > 0 && (
                    <Pagination page={pageParam} onChangePage={onChangePage} />
                )}
            </div>
        </div>
    );
};

export default Table;

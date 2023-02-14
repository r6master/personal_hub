import * as React from 'react';
import Pagination from './Pagination';
import { StyledToolTip } from '../Style/CommonComponentStyle';

const TableLayout = props => {
    const { columns, selectedRow,
        pageParam, handleChangePage,
        dataSet, isOpenDetail,
        onRowClick, renderContent,
    } = props;

    const [isToolTipShow, setIsToolTipShow] = React.useState(false);
    const [toolTipContent, setToolTipContent] = React.useState('');

    const handleShowToolTip = (e) => {
        var target = e.target;
        setIsToolTipShow(false);
        setToolTipContent('');
        if (!target.matches('.isOverFlow') && !target.matches('.TextEllipsis')) return;
        if (target.scrollWidth > target.clientWidth) {
            setIsToolTipShow(true);
            setToolTipContent(target.textContent);
        }
    }

    const renderTableHeader = columns.map(column => (
        <div key={column.label}
            style={{
                minWidth: column.minWidth,
                width: column.width,
                textAlign: column.align,
            }}
        >
            <label className="Body2">{column.label}</label>
        </div>
    ));

    return (
        <div className="TableLayout">
            <div className="TableContainer">
                <div className="TableBox">
                    <div className="TableHeader">
                        {renderTableHeader}
                    </div>
                    <div className="TableBody">
                        {dataSet &&
                            dataSet.map(data => (
                                <div key={data.id}
                                    className={"TableRow " + ((selectedRow === data.id && isOpenDetail) ? 'SelectedRow' : '')}
                                    onClick={() => onRowClick(data)}>
                                    {columns.map(column => (
                                        <div className="TableCell"
                                            key={column.id}
                                            style={{
                                                minWidth: column.minWidth,
                                                width: column.width,
                                            }}
                                            onMouseOver={e => handleShowToolTip(e)}
                                        >
                                            {isToolTipShow ?
                                                (<>
                                                    <StyledToolTip title={toolTipContent} arrow>
                                                        <div>
                                                            {renderContent(column, data)}
                                                        </div>
                                                    </StyledToolTip>
                                                </>
                                                ) : (
                                                    <>
                                                        {renderContent(column, data)}
                                                    </>
                                                )
                                            }
                                        </div>
                                    )
                                    )}
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>

            <div className="PaginationLayout">
                {pageParam.totalPage > 0 && (
                    <Pagination page={pageParam} onChangePage={handleChangePage} />
                )}
            </div>

        </div>
    );
};

export default TableLayout;

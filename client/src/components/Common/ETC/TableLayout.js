import * as React from 'react';
import Pagination from './Pagination';
import { StyledToolTip } from '../Style/CommonComponentStyle';
import ZinnoSpaceLobby from '../Icon/ZinnoSpaceLobby';

const TableLayout = props => {
    const {
        columns,
        selectedRow,
        pageParam,
        handleChangePage,
        dataSet,
        onRowClick,
        renderContent,
        onRightClick,
        emptyMessage
    } = props;

    const [isToolTipShow, setIsToolTipShow] = React.useState(false);
    const [toolTipContent, setToolTipContent] = React.useState('');

    const handleShowToolTip = e => {
        var target = e.target;
        setIsToolTipShow(false);
        setToolTipContent('');
        if (!target.matches('.isOverFlow') && !target.matches('.TextEllipsis')) return;
        if (target.scrollWidth > target.clientWidth) {
            setIsToolTipShow(true);
            setToolTipContent(target.textContent);
        }
    };

    const renderTableHeader = columns.map(column => (
        <div
            key={column.label}
            style={{
                minWidth: column.minWidth,
                width: column.width,
                textAlign: column.align,
            }}
        >
            <label className="Body_14pt">{column.label}</label>
        </div>
    ));
    let isIOS =
        /iPad|iPhone|iPod/.test(navigator.platform) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return (
        <div className="CommonTableLayout">
            <div className="CommonTableContainer">
                {/* <div className="CommonTableBox"> */}
                    <div className="CommonTableHeader">{renderTableHeader}</div>
                    <div className="CommonTableBody">
                        {dataSet?.length !== 0 ?
                            dataSet?.map(data => (
                                <div
                                    key={data.id}
                                    className="CommonTableRow"
                                    onClick={e => {
                                        if(!onRowClick)return //onRowClick이 선언 되지 않았으면 종료
                                        onRowClick(data);
                                        if (onRightClick && selectedRow === data.id && isIOS) {
                                            onRightClick(e, data);
                                        }
                                    }}
                                    onContextMenu={
                                        onRightClick ? e => onRightClick(e, data) : () => {}
                                    }
                                >
                                    {columns.map(column => (
                                        <div
                                            className="CommonTableCell "
                                            key={column.id}
                                            style={{
                                                minWidth: column.minWidth,
                                                width: column.width,
                                            }}
                                            onMouseOver={e => handleShowToolTip(e)}
                                        >
                                            {isToolTipShow ? (
                                                <>
                                                    <StyledToolTip title={toolTipContent} arrow>
                                                        <div>{renderContent(column, data)}</div>
                                                    </StyledToolTip>
                                                </>
                                            ) : (
                                                <>{renderContent(column, data)}</>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )): <div className='EmptyMessage'>
                                <ZinnoSpaceLobby width={40} height={40}/>
                                <span className='Body1 '>{emptyMessage}</span>
                                </div>}
                    </div>
                </div>
            {/* </div> */}

            <div className="PaginationLayout">
                {pageParam.totalPage > 0 && (
                    <Pagination page={pageParam} onChangePage={handleChangePage} />
                )}
            </div>
        </div>
    );
};

export default TableLayout;

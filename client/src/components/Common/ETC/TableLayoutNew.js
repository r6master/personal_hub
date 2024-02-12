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
        renderHeader,
        renderRow,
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

    let isIOS =
        /iPad|iPhone|iPod/.test(navigator.platform) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return (
        <div className="CommonTableLayout">
            <div className="CommonTableContainer">
                    <div className="CommonTableHeader">{renderHeader(columns)}</div>
                    <div className="CommonTableBody">
                        {dataSet?.length !== 0 ?
                            dataSet?.map(rowData => (
                                <div
                                    key={rowData.id}
                                    className="CommonTableRow"
                                    onClick={e => {
                                        if(!onRowClick)return //onRowClick이 선언 되지 않았으면 종료
                                        onRowClick(rowData);
                                        if (onRightClick && selectedRow === rowData.id && isIOS) {
                                            onRightClick(e, rowData);
                                        }
                                    }}
                                    onContextMenu={
                                        onRightClick ? e => onRightClick(e, rowData) : () => {}
                                    }
                                >
                                    {renderRow(columns, rowData)}
                                </div>
                            )): <div className='EmptyMessage'>
                                <ZinnoSpaceLobby width={40} height={40}/>
                                <span className='Body1 '>{emptyMessage}</span>
                                </div>}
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

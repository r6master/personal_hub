import { IconButton, Link } from '@mui/material';
import * as React from 'react';
import ChevronRight from '../Icon/ChevronRight';
import ChevronLeft from '../Icon/ChevronLeft';

const Pagination = props => {
    const { page, onChangePage } = props;
    const [lastPresentPage, setLastPresentPage] = React.useState(null);

    React.useEffect(() => {
        setLastPresentPage(5);
    }, [page.totalPage]);

    const handleChangePage = prop => () => {
        onChangePage(prop);
    };

    const renderPage = () => {
        let result = [];
        let startPage = 0;
        if (lastPresentPage > page.totalPage) {
            setLastPresentPage(page.totalPage);
        }

        if (lastPresentPage - 5 < 0) {
            startPage = 0;
        } else if (lastPresentPage % 5 !== 0) {
            startPage = lastPresentPage - (lastPresentPage % 5);
        } else {
            startPage = lastPresentPage - 5;
        }

        for (let i = startPage; i < lastPresentPage; i++) {
            result.push(
                <li key={i}>
                    <Link
                        onClick={handleChangePage(i)}
                        className={page.currentPage === i ? 'Active Num' : 'Num'}
                    >
                        {i + 1}
                    </Link>
                </li>,
            );
        }
        return result;
    };

    // const handleMoveFirstPage = () => {
    //     onChangePage(0);
    //     setLastPresentPage(5);
    // };

    // const handleMoveLastPage = () => {
    //     onChangePage(page.totalPage - 1);
    //     setLastPresentPage(page.totalPage);
    // };

    const handleMovePrevPage = () => {
        if (lastPresentPage <= 5) return;
        // onChangePage(lastPresentPage - 10);
        if (lastPresentPage % 5 === 0) {
            onChangePage(lastPresentPage - 10);
            return setLastPresentPage(lastPresentPage - 5);
        }
        setLastPresentPage(lastPresentPage - (lastPresentPage % 5));
        onChangePage(lastPresentPage - (lastPresentPage % 5) - 5);
    };

    const handleMoveNextPage = () => {
        // if (lastPresentPage + 5 > page.totalPage) return;
        if (lastPresentPage + 1 > page.totalPage) return;

        // 다음 페이지가 5장 미만 일 때
        if (lastPresentPage + 5 >= page.totalPage) {
            setLastPresentPage(page.totalPage);
            return onChangePage(page.totalPage - (page.totalPage % 5));
        }
        // 다음 페이지가 5장 일 때
        setLastPresentPage(lastPresentPage + 5);
        onChangePage(page.currentPage + 5);
    };

    return (
        <div className="PaginationContainer">
            <ul className="Pagination">
                {/* <li>
                    <Link onClick={handleMoveFirstPage} className="First">
                        첫페이지
                    </Link>
                </li> */}
                <li>
                    <IconButton
                        onClick={handleMovePrevPage}
                        className="Arrow Left"
                        disabled={(lastPresentPage < 5 || page.currentPage === 0) ? true : false}
                    >
                        <ChevronLeft size={24} color={(lastPresentPage < 5 || page.currentPage === 0) ? '#E7E9EC' : null} />
                    </IconButton>
                </li>
                {renderPage()}
                <li>
                    <IconButton
                        onClick={handleMoveNextPage}
                        className="Arrow Right"
                        disabled={lastPresentPage === page.totalPage ? true : false}
                    >
                        <ChevronRight
                            size={24}
                            color={lastPresentPage === page.totalPage ? '#E7E9EC' : null}
                        />
                    </IconButton>
                </li>
                {/* <li>
                    <Link onClick={handleMoveLastPage} className="Last">
                        마지막페이지
                    </Link>
                </li> */}
            </ul>
        </div>
    );
};

export default Pagination;

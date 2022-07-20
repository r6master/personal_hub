import { IconButton, Link } from '@mui/material';
import * as React from 'react';
import ChevronRight from '../Icon/ChevronRight';
import ChevronLeft from '../Icon/ChevronLeft';

const Pagination = props => {
    const { page, onChangePage } = props;
    const [lastPresentPage, setLastPresentPage] = React.useState(5);

    React.useEffect(() => {
        console.log({ page });
    }, [page]);

    const handleChangePage = prop => () => {
        onChangePage(prop);
    };

    const renderPage = () => {
        let result = [];
        let startPage = 0;

        if (lastPresentPage > page.totalPage) {
            setLastPresentPage(page.totalPage);
        }

        startPage = lastPresentPage - 5 < 0 ? 0 : lastPresentPage - 5;
        for (let i = startPage; i < lastPresentPage; i++) {
            result.push(
                <li>
                    <Link
                        onClick={handleChangePage(i)}
                        className={page.currentPage === i ? 'Active Num' : 'Num'}
                    >
                        {i + 1}
                    </Link>
                </li>,
            );
        }
        console.log(result);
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
        console.log('ss', lastPresentPage);
        if (lastPresentPage <= 5) return;
        onChangePage(lastPresentPage - 10);
        setLastPresentPage(lastPresentPage - 5);
    };

    const handleMoveNextPage = () => {
        // if (lastPresentPage + 5 > page.totalPage) return;
        if (lastPresentPage + 1 > page.totalPage) return;

        onChangePage(lastPresentPage);
        setLastPresentPage(lastPresentPage + 5);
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
                        disabled={lastPresentPage === 5 ? true : false}
                    >
                        <ChevronLeft size={14} color={lastPresentPage === 5 ? '#E7E9EC' : null} />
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
                            size={14}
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

import { Link } from '@mui/material';
import * as React from 'react';

const Pagination = props => {
    const { page, onChangePage } = props;
    const [lastPresentPage, setLastPresentPage] = React.useState(5);

    const handleChangePage = prop => () => {
        onChangePage(prop);
    };

    const renderPage = () => {
        let result = [];
        let startPage = 0;

        if(lastPresentPage > page.totalPage){
            setLastPresentPage(page.totalPage)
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
        return result;
    };

    const handleMoveFirstPage = () => {
        onChangePage(0);
        setLastPresentPage(5)
    };

    const handleMoveLastPage = () => {
        onChangePage(page.totalPage - 1);
        setLastPresentPage(page.totalPage)
    };

    const handleMovePrevPage = () => {
        if(lastPresentPage <= 5) return
        onChangePage(lastPresentPage - 10);
        setLastPresentPage(lastPresentPage - 5)
    };

    const handleMoveNextPage = () => {
        if(lastPresentPage + 5 > page.totalPage) return;

        onChangePage(lastPresentPage);
        setLastPresentPage(lastPresentPage + 5)
    };

    return (
        <div className="PaginationContainer">
            <ul className="Pagination">
                <li>
                    <Link onClick={handleMoveFirstPage} className="First">
                        첫페이지
                    </Link>
                </li>
                <li>
                    <Link onClick={handleMovePrevPage}  className="Arrow Left">
                        prev
                    </Link>
                </li>
                {renderPage()}
                <li>
                    <Link onClick={handleMoveNextPage} className="Arrow Right">
                        next
                    </Link>
                </li>
                <li>
                    <Link onClick={handleMoveLastPage} className="Last">
                        마지막페이지
                    </Link>
                </li>
            </ul>
        </div>
    );
};

export default Pagination;

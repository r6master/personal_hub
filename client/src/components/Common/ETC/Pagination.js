import * as React from 'react';
import { IconButton } from '@mui/material';
import { BGIconImageButtonStyle } from '../Style/CommonComponentStyle';
import SearchIcon from '../Icon/Search';

const Pagination = props => {
    const { page, onChangePage } = props;

    React.useEffect(() => {
        console.log(page);
    }, [page]);

    const handleChangePage = prop => () => {
        onChangePage(prop);
    };

    const renderPage = () => {
        let result = [];
        for (let i = 0; i < page.totalPage; i++) {
            result.push(
                <li>
                    <a
                        href="#"
                        onClick={handleChangePage(i)}
                        className={page.currentPage === i ? 'Active Num' : 'Num'}
                    >
                        {i + 1}
                    </a>
                </li>,
            );
        }
        return result;
    };

    return (
        <div className="PaginationContainer">
            <ul className="Pagination">
                <li>
                    <a href="#" className="First">
                        첫페이지
                    </a>
                </li>
                <li>
                    <a href="#" className="Arrow Left">
                        prev
                    </a>
                </li>
                {renderPage()}
                <li>
                    <a href="#" className="Arrow Right">
                        next
                    </a>
                </li>
                <li>
                    <a href="#" className="Last">
                        마지막페이지
                    </a>
                </li>
            </ul>
        </div>
    );
};

export default Pagination;

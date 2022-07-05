import * as React from 'react';
import '../Style/Company.css';
import SearchBox from '../../Common/ETC/SearchBox';

const CompanyList = () => {
    const [keyword, setKeyword] = React.useState('');
    const [searchParam, setSearchParam] = React.useState({
        keyword: null,
        sort_key: 'time_create',
        sort_order: 'DESC',
    });
    const [pageParam, setPageParam] = React.useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    const fetchUsers = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/companies`,
            {
                params: {
                    keyword: paramSearch.keyword,
                    sort_key: paramSearch.name,
                    sort_order: paramSearch.sort_order,
                    page: paramPage.currentPage,
                    limit: paramPage.limit,
                },
            },
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(resetUsers());
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / parseInt(result.limit)),
                currentPage: parseInt(result.page),
            });
            dispatch(setUsers(result.users));
        }
    };

    const initParam = () => {
        let paramSearch = {
            ...searchParam,
            keyword: null,
            sort_key: 'time_create',
            sort_order: 'DESC',
        };
        let paramPage = {
            ...pageParam,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        };
        setSearchParam(paramSearch);
        setPageParam(paramPage);

        return { paramSearch, paramPage };
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleSearchList = async value => {
        let searchOption = searchParam;
        let searchPageOption = pageParam;
        if (value === '') {
            searchOption = initParam().paramSearch;
            searchPageOption = initParam().paramPage;
        }
        setKeyword(value);
        searchOption = {
            ...searchOption,
            keyword: value === '' ? null : value,
        };
        searchPageOption = {
            ...searchPageOption,
            currentPage: 0,
        };

        setSearchParam(searchOption);
        setPageParam(searchPageOption);

        await fetchUsers(searchOption, searchPageOption);
    };

    return (
        <div className="UserContainer">
            <div className="H8 UserLabel">
                <label>Company : 5</label>
                <div className="SearchContainer">
                    <div className="OptionFrame">
                        <SearchBox
                            width="15.54rem"
                            height="2.5rem"
                            isDetailSearchOption={false}
                            isDetailSearchWindow={false}
                            searchType={'User'}
                            onKeyPress={handleSearchList}
                            onSearchList={null}
                            searchList={[]}
                            keyword={keyword}
                            onChangeKeyword={handleChangeKeyword}
                            detailSearchComponent={null}
                            onDetailSearchCancel={null}
                            onDetailSearchClick={null}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyList;

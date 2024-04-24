import React from 'react';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import styles from './Favorite.module.css';
import FavoriteTable from './FavoriteTable';
import AddUserFavoriteModal from './AddUserFavoriteModal';
import * as constants from './constants';
import SearchBox from '../Common/ETC/SearchBox';
import useDisplay from '../../utils/CustomHooks/useDisplay';
import '../../zinnoSPACE.css';

const spaceCreateBtnStyle = {
    display: 'flex',
    height: '36px',
    borderRadius: '20px',
    backgroundColor: '#3E7BFA',
    color: 'white',
    boxShadow: 'none',
    textTransform: 'none',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: '1.25rem',
    paddingBottom: '1.25rem',
};

const initPageParam = {
    limit: 9,
    totalCount: 0,
    currentPage: 0,
    totalPage: 0,
};

function Favorite(props) {
    const { isRefresh } = props;
    const { display } = useDisplay();
    const [searchKeyword, setSearchKeyword] = React.useState('');
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isReloadList, setIsReloadList] = React.useState(false);
    const [availability, setAvailability] = React.useState(null);
    const [pageParam, setPageParam] = React.useState(initPageParam);

    const handleModalOpen = isOpen => {
        setIsModalOpen(isOpen);
    };

    const handleReloadList = refreshList => {
        setIsReloadList(refreshList);
    };

    const handleFilterOptionChange = option => {
        setAvailability(option.value);
        setPageParam(initPageParam);
        setIsReloadList(true);
    };

    const handleSearchKeyword = value => {
        setSearchKeyword(value);
        setPageParam(initPageParam);
        setIsReloadList(true);
    };

    const handleChangeKeyword = value => {
        setSearchKeyword(value);
    };

    const handleSetPageParam = param => {
        setPageParam(param);
    };

    return (
        <div className="ListMainLayout" style={{ padding: display === 'mobile' ? '4px' : '' }}>
            <div className="TitleLayout">
                <label className="LargeTitle Title">Partners</label>
                <button 
                    className="LargeButtonRound BlueFilled" 
                    onClick={() => handleModalOpen(true)}>
                    + New
                </button>
            </div>
            <div className={styles.HeaderBottom}>
                <SearchBox
                    width={display === 'mobile' ? '9rem' : '20rem'}
                    searchType={display === 'mobile' ? 'Search' : 'Search User'}
                    onKeyPress={handleSearchKeyword}
                    keyword={searchKeyword}
                    onChangeKeyword={handleChangeKeyword}
                />
                <BaseSelectBox
                    title="Show All"
                    item={constants.FAVORITE_FILTER_OPTIONS}
                    isRefresh={isRefresh}
                    isHideAll={true}
                    onChange={handleFilterOptionChange}
                />
            </div>
            <div className="PartnersTable" style={{ width: '90%', margin: '0 auto' }}>
                <FavoriteTable
                    isReloadList={isReloadList}
                    onReload={handleReloadList}
                    availability={availability}
                    searchKeyword={searchKeyword}
                    onSetPageParam={handleSetPageParam}
                    pageParam={pageParam}
                />
            </div>

            {isModalOpen && (
                <AddUserFavoriteModal
                    isModalOpen={isModalOpen}
                    onClose={() => handleModalOpen(false)}
                    onAddUser={handleReloadList}
                />
            )}
        </div>
    );
}

export default Favorite;

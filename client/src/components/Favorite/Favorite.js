import { Button } from '@mui/material';
import React from 'react';
import ThickPlus from '../Common/Icon/ThickPlus';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import styles from './Favorite.module.css';
import FavoriteTable from './FavoriteTable';
import AddUserFavoriteModal from './AddUserFavoriteModal';
import * as constants from './constants';
import SearchBox from '../Common/ETC/SearchBox';
import useDisplay from '../../utils/CustomHooks/useDisplay';
// import constants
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
        <main className={styles.FavoriteContainer}>
            <header className="FavoriteHeader">
                <div className={styles.HeaderTop}>
                    <label className="LargeTitle Title" style={{ color: '#000000' }}>
                        Partners
                    </label>
                    <Button
                        variant="contained"
                        disableElevation
                        onClick={() => handleModalOpen(true)}
                        sx={spaceCreateBtnStyle}
                    >
                        <div className={styles.AddButton}>
                            <ThickPlus color="#fff" size="12" />
                        </div>
                        <div className="ButtonText1 CreateText">ADD</div>
                    </Button>
                </div>
                <div className={styles.HeaderBottom}>
                    <SearchBox
                        height={display === 'mobile' ? '2.5rem' : '3rem'}
                        width={display === 'mobile' ? '9rem' : '20.75rem'}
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
            </header>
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
        </main>
    );
}

export default Favorite;

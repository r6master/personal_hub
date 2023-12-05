import { Button } from '@mui/material';
import React from 'react';
import ThickPlus from '../Common/Icon/ThickPlus';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import styles from './Favorite.module.css'
import { FAVORITE_FILTER_OPTIONS } from './constants';
import PartnersTable from './PartnersTable';
import AddUserFavoriteModal from './AddUserFavoriteModal';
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
    paddingTop: '0.75rem',
    paddingBottom: '0.75rem',
};

const initParam = {
    searchParam: {
        keyword: null,
        sort_key: 'first_name',
        sort_order: 'DESC',
    },
    pageParam: {
        limit: 9,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    }
};

function Favorite(props) {
    const { setIsRefresh, isRefresh } = props;

    const [searchParam, setSearchParam] = React.useState(initParam.searchParam);
    const [pageParam, setPageParam] = React.useState(initParam.pageParam);
    const [isModalOpen, setIsModalOpen] = React.useState(false)
    const [isRefreshList, setIsRefreshList] = React.useState(false)

    const handleModalOpen = (isOpen) => {
        setIsModalOpen(isOpen)
    }

    const handleRefreshList = refreshList => {
        setIsRefreshList(refreshList)
    }

    return (
        <main className={styles.FavoriteContainer}>
            <header className="FavoriteHeader">
                <div className={styles.HeaderTop}>
                <label className="LargeTitle Title">Space</label>
            <Button
                        variant="contained"
                        disableElevation
                        onClick={()=>handleModalOpen(true)}
                        sx={spaceCreateBtnStyle}
                    >
                        <div className="CreatePlusBtn">
                            <ThickPlus color="#fff" size="12" />
                        </div>
                        <div className="ButtonText1 CreateText">ADD</div>
                    </Button>
                </div>
                <div className="HeaderBottom">
                <BaseSelectBox
                        title="Show All"
                        item={FAVORITE_FILTER_OPTIONS}
                        isRefresh={isRefresh}
                        isHideAll={true}
                        // onChange={handleChangePrivacyOption}
                    />
                </div>

            </header>
            <div className="PartnersTable">
                <PartnersTable
                    pageParam={pageParam}
                    searchParam={searchParam}
                    isRefreshList={isRefreshList}
                    onRefresh={handleRefreshList}
                />
            </div>

            { isModalOpen && <AddUserFavoriteModal isModalOpen={isModalOpen} onClose={()=>handleModalOpen(false)} onAddUser={handleRefreshList}/>

}
        </main>
    );
}

export default Favorite;
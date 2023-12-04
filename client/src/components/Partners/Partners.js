import { Button } from '@mui/material';
import React from 'react';
import ThickPlus from '../Common/Icon/ThickPlus';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import styles from './Partners.module.css'
import { PARTNERS_FILTER_OPTIONS } from './constants';
import PartnersTable from './PartnersTable';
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
    pageParam: {
        limit: 9,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    },
};

function Partners(props) {
    const { setIsRefresh, isRefresh } = props;

    const [pageParam, setPageParam] = React.useState(initParam.pageParam);
    return (
        <main className='PartnersContainer'>
            <header className="PartnersHeader">
                <div className={styles.HeaderTop}>
                <label className="LargeTitle Title">Space</label>
            <Button
                        variant="contained"
                        disableElevation
                        // onClick={handleOpenCreateSpaceClick}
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
                        item={PARTNERS_FILTER_OPTIONS}
                        isRefresh={isRefresh}
                        isHideAll={true}
                        // onChange={handleChangePrivacyOption}
                    />
                </div>

            </header>
            <div className="PartnersTable">
                <PartnersTable
                    pageParam={pageParam}
                />
            </div>
        </main>
    );
}

export default Partners;
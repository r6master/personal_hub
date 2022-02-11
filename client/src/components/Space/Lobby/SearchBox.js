import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as ColorTypes from '../../Common/Style/ColorType';
import styles from '../Style/Space.module.css';
import LobbyDetailCard from './LobbyDetailCard';
import { setPage, resetSpace, fetchSpaceListData } from '../../../actions';
import { Stack, InputBase, IconButton, Pagination, Button, Snackbar, Alert } from '@mui/material';
import SpaceCard from './LobbyCard';
import { CreateButtonStyle } from '../Style/SpaceStyle';
import AddSpaceModal from '../../Modals/AddSpaceModal';
import SearchIcon from '../../Common/Icon/Search';
import DetailSearch from '../../Common/Button/DetailSearch';
import Invite from '../../Common/Button/Invite';
import BaseFrame from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import Filter2Icon from '../../Common/Icon/Filter2';
import '../Style/Lobby.css';
import DetailSearchModal from '../../Modals/DetailSearchModal';
import Cross from '../../Common/Icon/Cross';

const SearchBox = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const [isModalVisible, setIsModalVisible] = useState(false);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const openDetailSearchModal = () => {
        setIsModalVisible(true);
    };

    const closeopenDetailSearchModal = () => {
        setIsModalVisible(false);
    };

    const modalTitle = (
        <Stack flexDirection={'row'} alignItems={'center'}>
            <div className="FilterIcon">
                <Filter2Icon size={26} color={'#3E7BFA'} />
                <span>Detail Search</span>
            </div>
            <IconButton onClick={closeopenDetailSearchModal}>
                <Cross />
            </IconButton>
        </Stack>
    );

    // const renderButton = (
    //     <article>
    //         <ButtonBaseFrame
    //             title="Search"
    //             loadingPosition="start"
    //             isLoading={false}
    //             isOutlined={true}
    //         />
    //     </article>
    // );

    return (
        <section className="SearchContainer">
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={1}>
                <Stack
                    className="SearchBox"
                    direction="row"
                    justifyContent="flex-start"
                    alignItems="center"
                    spacing={0}
                >
                    <div className="SearchIcon">
                        <SearchIcon size={13} />
                    </div>
                    <input
                        className="SearchInput"
                        placeholder="초대코드나 스페이스를 검색해보세요."
                    ></input>
                    <div className="DetailSearch">
                        <DetailSearch
                            BGColor={ColorTypes.DARKGRAY}
                            IconColor={ColorTypes.WHITE}
                            onClick={openDetailSearchModal}
                        />
                        <BaseFrame
                            title={modalTitle}
                            visible={isModalVisible}
                            contents={<DetailSearchModal />}
                            maxWidth={'md'}
                            // action={renderButton}
                        />
                    </div>
                </Stack>
                <Invite isNew={true} />
            </Stack>
        </section>
    );
};

export default SearchBox;

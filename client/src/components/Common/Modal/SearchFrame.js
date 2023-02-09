import * as React from 'react';
import '../Style/Common.css';
import BaseFrame from './BaseFrame';
import SearchBox from '../ETC/SearchBox';
import ButtonBaseFrame from '../Button/BaseFrame';

const SearchFrame = props => {
    const {
        isOpen,
        title,
        icon,
        searchType,
        selectItems,
        onChangeKeyword,
        onKeyPress,
        onSearchList,
        keyword,
        searchList,
        onClick,
        onClose,
    } = props;

    const renderContents = (
        <>
            <div className="SearchFrameContent">
                <SearchBox
                    width={'90%'}
                    searchType={searchType ? searchType : ''}
                    onSearchList={onSearchList}
                    searchList={searchList}
                    keyword={keyword}
                    onChangeKeyword={onChangeKeyword}
                    onKeyPress={onKeyPress}
                    dropBoxTopPosition="3.125rem"
                />
                {selectItems && <div className="SelectSearchItem">{selectItems}</div>}
            </div>
        </>
    );

    const renderAction = (
        <div className="ButtonFrame">
            <ButtonBaseFrame
                title="Done"
                isOutlined={true}
                isLoading={false}
                onClick={onClick}
                baseColor="#3E7BFA"
                width="1rem"
                height="30px"
                fontSize="0.8rem"
            />
        </div>
    );

    return (
        <BaseFrame
            isOpen={isOpen}
            isClose={true}
            icon={icon}
            onClick={onClose}
            title={title ? title : ''}
            contents={renderContents}
            action={renderAction}
            width={'650px'}
            minHeight={'300px'}
        />
    );
};

export default SearchFrame;

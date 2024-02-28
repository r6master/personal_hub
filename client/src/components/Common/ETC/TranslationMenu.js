import { Menu, Switch } from '@mui/material';
import React from 'react';
import styles from '../Style/Common.module.css';
import { updateUserTranscriptLanguage } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';

import SelectBaseFrame from '../../Common/SelectBox/BaseFrameV2';
import { languageList } from '../../../constants/dropDownMenuItem';
function TranslationMenu({
    anchorEl,
    setAnchorEl,
    enableTranslation,
    findLanguageName,
    onToggleTranslation,
}) {
    const openMenu = Boolean(anchorEl);
    const dispatch = useDispatch();
    const currentUserLang = useSelector(state => state.current_user.data.transcript_lang);

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLanguageSelect = language => {
        dispatch(updateUserTranscriptLanguage(language.languageCode));
    };

    return (
        <Menu
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
            anchorEl={anchorEl}
            open={openMenu}
            onClose={handleMenuClose}
        >
            <div className={styles.TranslateOption}>
                <div className={styles.TranslationSwitch}>
                    <Switch
                        checked={enableTranslation}
                        onChange={onToggleTranslation}
                        size="small"
                    />
                    <span>Show Translate</span>
                </div>
                <div className="TargetLanguageSelection">
                    <span>My Language</span>
                    <SelectBaseFrame
                        item={languageList}
                        value={findLanguageName(currentUserLang)}
                        onChange={handleLanguageSelect}
                        isHideAll={true}
                        width={'150px'}
                        size={'small'}
                    />
                </div>
            </div>
        </Menu>
    );
}

export default TranslationMenu;

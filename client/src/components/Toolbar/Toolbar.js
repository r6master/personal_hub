import React from 'react';
import { Tooltip, IconButton } from '@mui/material';
import styles from './Toolbar.module.css';

const Toolbar = props => {
    const { type, tools } = props;
    const handleClick = e => e.stopPropagation();
    const backgroundColor = type === 'TASK' ? '#a2d2ff' : '#ffffff';

    return (
        <div className={styles.Toolbar} onClick={handleClick} style={{ backgroundColor }}>
            {tools.map(({ description, disabled, onClick, url }, index) =>
                disabled ? (
                    <IconButton key={index} className={styles.ToolbarBtn} disabled={true}>
                        <img alt="toolbar-icon" className={styles.ToolbarIcon} src={url} />
                    </IconButton>
                ) : (
                    <Tooltip key={index} placement="left" title={description}>
                        <IconButton
                            sx={{ backgroundColor: 'white' }}
                            className={styles.ToolbarBtn}
                            disabled={false}
                            onClick={onClick}
                            size="small"
                        >
                            <img alt="toolbar-icon" className={styles.ToolbarIcon} src={url} />
                        </IconButton>
                    </Tooltip>
                ),
            )}
        </div>
    );
};

export default Toolbar;

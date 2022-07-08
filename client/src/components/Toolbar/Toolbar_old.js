import React from 'react';
import { Tooltip } from '@material-ui/core';
import { Button } from 'antd';
import styles from './Toolbar.module.css';

const handleClick = e => e.stopPropagation();

const Toolbar = ({ tools, type }) => {
    // 스텝 / 테스크 툴바에 따라 background 색상 변경하는 로직
    const backgroundColor = type === 'TASK' ? '#a2d2ff' : '#ffffff';
    return (
        <div className={styles.Toolbar} onClick={handleClick} style={{ backgroundColor }}>
            {tools.map(({ description, disabled, onClick, url }, index) =>
                disabled ? (
                    <Button
                        key={index}
                        className={styles.ToolbarBtn}
                        disabled={true}
                        shape="circle"
                    >
                        <img alt="toolbar-icon" className={styles.ToolbarIcon} src={url} />
                    </Button>
                ) : (
                    <Tooltip key={index} placement="left" title={description}>
                        <Button
                            className={styles.ToolbarBtn}
                            disabled={false}
                            shape="circle"
                            onClick={onClick}
                        >
                            <img alt="toolbar-icon" className={styles.ToolbarIcon} src={url} />
                        </Button>
                    </Tooltip>
                ),
            )}
        </div>
    );
};

export default Toolbar;

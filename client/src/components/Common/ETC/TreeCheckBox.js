import * as React from 'react';
import '../Style/Common.css';
import PropTypes from 'prop-types';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import TreeView from '@mui/lab/TreeView';
import TreeItem, { treeItemClasses } from '@mui/lab/TreeItem';
import Typography from '@mui/material/Typography';
import MailIcon from '@mui/icons-material/Mail';
import DeleteIcon from '@mui/icons-material/Delete';
import Label from '@mui/icons-material/Label';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import InfoIcon from '@mui/icons-material/Info';
import ForumIcon from '@mui/icons-material/Forum';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';

import ChevronDownSmallIcon from '../Icon/ChevronDownSmall';
import ChevronRightSmallIcon from '../Icon/ChevronRightSmall';
import EmptyCheckBoxIcon from '../Icon/EmptyCheckBox';
import CheckBoxIcon from '../Icon/CheckBox';
import IndeterminateStatesCheckBoxIcon from '../Icon/IndeterminateStatesCheckBox';
import { useSelector, useDispatch } from 'react-redux';

const StyledTreeItemRoot = styled(TreeItem)(({ theme }) => ({
    color: theme.palette.text.secondary,
    [`& .${treeItemClasses.content}`]: {
        color: theme.palette.text.secondary,
        marginBottom: '8px',
        fontWeight: theme.typography.fontWeightMedium,
        '&:hover': {
            backgroundColor: `transparent`,
        },
        '&.Mui-focused, &.Mui-selected, &.Mui-selected.Mui-focused': {
            backgroundColor: `transparent`,
        },
        [`& .${treeItemClasses.label}`]: {
            fontWeight: 'inherit',
            color: 'inherit',
        },
    },
    [`& .${treeItemClasses.group}`]: {
        marginLeft: 7,
        [`& .${treeItemClasses.content}`]: {
            paddingLeft: theme.spacing(2),
        },
    },
}));

function StyledTreeItem(props) {
    const {
        title,
        id,
        parentId,
        isCheck,
        isIndeterminate,
        onClickCheckBox,
        bgColor,
        color,
        labelIcon: LabelIcon,
        labelInfo,
        labelText,
        ...other
    } = props;

    let result = [];
    if (isCheck) {
        result.push(<CheckBoxIcon size={18} />);
    } else if (isIndeterminate && parentId) {
        result.push(<IndeterminateStatesCheckBoxIcon size={18} />);
    } else {
        result.push(<EmptyCheckBoxIcon size={16} />);
    }

    return (
        <StyledTreeItemRoot
            label={
                <div className="TreeCheckBoxItemContainer">
                    <button className="CheckBox" onClick={e => onClickCheckBox(e, id, parentId)}>
                        {result}
                    </button>
                    <lable className="InputText">{title}</lable>
                </div>
            }
            {...other}
        ></StyledTreeItemRoot>
    );
}

StyledTreeItem.propTypes = {
    bgColor: PropTypes.string,
    color: PropTypes.string,
    labelIcon: PropTypes.elementType.isRequired,
    labelInfo: PropTypes.string,
    labelText: PropTypes.string.isRequired,
};

export default function GmailTreeView(props) {
    const { data, isCheckSiblingMode } = props;
    const [values, setChecked] = React.useState([]);

    const handleClickCheckBox = (e, id, parentId) => {
        e.stopPropagation();
        let result = true;
        let checkCount = values[parentId] ? values[parentId] : 0;
        if (values[id] && values[id].isCheck) {
            result = false;
            checkCount = checkCount - 1;
        } else {
            checkCount = checkCount + 1;
        }

        setChecked(prev => {
            return {
                ...prev,
                [id]: { isCheck: result },
                [parentId]: { ...values[parentId], checkCount: checkCount },
            };
        });
    };

    const renderTreeNodes = (data, parentId) =>
        data.map(item => {
            let isCheck = values[item.key] ? values[item.key].isCheck : false;

            if (item.children) {
                let isIndeterminate = false;
                if (
                    values[item.key] &&
                    values[item.key].checkCount &&
                    item.children.length !== 0 &&
                    item.children.length !== values[item.key].checkCount
                ) {
                    isIndeterminate = true;
                }
                if (
                    values[item.key] &&
                    values[item.key].checkCount &&
                    item.children.length !== 0 &&
                    item.children.length === values[item.key].checkCount
                ) {
                    isCheck = true;
                }

                return (
                    <StyledTreeItem
                        nodeId={item.key}
                        {...item}
                        onClickCheckBox={handleClickCheckBox}
                        id={item.key}
                        parentId={parentId}
                        isCheck={isCheck}
                        isIndeterminate={isIndeterminate}
                    >
                        {renderTreeNodes(item.children, item.key)}
                    </StyledTreeItem>
                );
            }
            return (
                <StyledTreeItem
                    nodeId={item.key}
                    {...item}
                    id={item.key}
                    parentId={parentId}
                    onClickCheckBox={handleClickCheckBox}
                />
            );
        });

    return (
        <TreeView
            aria-label="gmail"
            defaultCollapseIcon={<ChevronDownSmallIcon size={16} />}
            defaultExpandIcon={<ChevronRightSmallIcon size={16} />}
            defaultEndIcon={<div style={{ width: 16 }} />}
            sx={{ height: '100%', width: '100%', flexGrow: 1, overflowY: 'auto' }}
        >
            {data && renderTreeNodes(data)}
        </TreeView>
    );
}

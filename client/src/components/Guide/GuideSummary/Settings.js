import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Typography, Card, Form, Icon, Radio, Select } from 'antd';
import AssignGroupModal from '../../Modals/AssignGroupModal';
import {
    changeGuideInput,
    fetchGuideGroup,
    resetGuideGroup,
    setDefaultGuidePrivacyLevel,
    changeGuideGroup,
} from '../../../actions';
import styles from '../Style/Guide.module.css';
import { authorizeRequest } from '../../../utils/token';
import axios from 'axios';

const { Option } = Select;

class Settings extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isGroupBtnVisible: false,
            isGuideGroupModalVisible: false,
            groupPath: '',
        };
        this.onGuideGroupModalOpen = this.onGuideGroupModalOpen.bind(this);
        this.onGuideGroupModalCancel = this.onGuideGroupModalCancel.bind(this);
        this.handleGuideTypeChange = this.handleGuideTypeChange.bind(this);
        this.handleGuidePrivacyLevelChange = this.handleGuidePrivacyLevelChange.bind(this);
        this.handleGroupPath = this.handleGroupPath.bind(this);
    }

    componentDidMount() {
        console.log(this.props.privacy_level.public);

        if (this.props.privacy_level.public !== '') {
            this.props.setDefaultGuidePrivacyLevel(this.getDefaultPrivacyLevel());
        }
    }

    componentDidUpdate(prevProps) {
        if (this.props.privacy_level.public !== prevProps.privacy_level.public) {
            this.props.setDefaultGuidePrivacyLevel(this.getDefaultPrivacyLevel());
        }
    }

    componentWillUnmount() {
        this.props.resetGuideGroup();
    }

    getDefaultPrivacyLevel() {
        if (this.props.guide_mode === 'VIEW') {
            return this.props.guide_privacy_level;
        } else {
            if (this.props.current_user.data.company_id) {
                console.log('company', this.props.privacy_level.company);
                return this.props.privacy_level.company;
            } else {
                console.log('public', this.props.privacy_level.public);
                return this.props.privacy_level.public;
            }
        }
    }

    onGuideGroupModalOpen() {
        this.setState({ isGuideGroupModalVisible: true });
    }

    onGuideGroupModalCancel() {
        this.setState({ isGuideGroupModalVisible: false });
    }

    handleGuideTypeChange(e) {
        this.props.changeGuideInput(e.target.value, 'type');
    }

    handleGuidePrivacyLevelChange(value) {
        this.props.resetGuideGroup();
        this.setState({ groupPath: '' });
        if (value === this.props.privacy_level.group) {
            this.onGuideGroupModalOpen();
            this.setState({ isGroupBtnVisible: true });
            this.props.guide_mode === 'VIEW' && this.props.fetchGuideGroup(this.props.guide_id);
        } else {
            this.setState({ isGroupBtnVisible: false });
        }
        this.props.changeGuideInput(value, 'privacy_level');
    }

    async handleGroupPath() {
        let path = '';
        for (let i = 0; i < this.props.guide_group.data.length; i++) {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${this.props.guide_group.data[i]}`,
                authorizeRequest(),
            );
            path = request.data.path + '\n' + path;
            this.setState({ groupPath: path });
        }
    }

    renderGuideGroupList() {
        if (this.state.groupPath === '') this.handleGroupPath();
        return (
            (this.state.isGroupBtnVisible ||
                this.props.guide_privacy_level === this.props.privacy_level.group) &&
            this.state.groupPath !== '' && (
                <Form.Item label="Assigned Group">
                    <Typography>
                        {this.state.groupPath
                            .split('\n')
                            .sort()
                            .map(line => {
                                return (
                                    <span>
                                        {line}
                                        <br />
                                    </span>
                                );
                            })}
                    </Typography>
                </Form.Item>
            )
        );
    }

    render() {
        return (
            <Card
                className={styles.SettingsCard}
                size="small"
                title={
                    <div>
                        <Icon type="setting" /> Settings
                    </div>
                }
            >
                <Form.Item label="Type">
                    <Radio.Group
                        disabled={this.props.guide_mode === 'VIEW'}
                        value={this.props.type}
                        onChange={this.handleGuideTypeChange}
                    >
                        <Radio disabled value="AR">
                            AR
                        </Radio>
                        <Radio value="PROCEDURE">Procedure</Radio>
                        <Radio value="CHECKLIST">Checklist</Radio>
                    </Radio.Group>
                </Form.Item>
                <Form.Item label="Privacy Level">
                    <Select
                        className={styles.Input}
                        disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                        notFoundContent={null}
                        onChange={this.handleGuidePrivacyLevelChange}
                        value={this.props.guide_privacy_level}
                    >
                        <Option value={this.props.privacy_level.public}>PUBLIC</Option>
                        <Option
                            disabled={this.props.current_user.data.company_id ? false : true}
                            value={this.props.privacy_level.company}
                        >
                            COMPANY
                        </Option>
                        <Option
                            disabled={this.props.current_user.data.company_id ? false : true}
                            value={this.props.privacy_level.group}
                        >
                            GROUP
                        </Option>
                        <Option value={this.props.privacy_level.private}>PRIVATE</Option>
                    </Select>
                    {(this.state.isGroupBtnVisible ||
                        this.props.guide_privacy_level === this.props.privacy_level.group) && (
                        <Button
                            className={styles.GroupBtn}
                            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                            icon="more"
                            shape="circle"
                            size="small"
                            onClick={this.onGuideGroupModalOpen}
                        />
                    )}
                </Form.Item>
                {this.renderGuideGroupList()}
                <AssignGroupModal
                    visible={this.state.isGuideGroupModalVisible}
                    onCancel={this.onGuideGroupModalCancel}
                    onGroupChange={null}
                    handleGroupPath={this.handleGroupPath}
                    item={this.props.guide_group.data}
                    onFetchGroup={this.props.fetchGuideGroup}
                    onResetGroup={this.props.resetGuideGroup}
                    onChangeGroup={this.props.changeGuideGroup}
                    modalType="guide"
                />
            </Card>
        );
    }
}

function mapStateToProps({
    current_user,
    guide,
    guide_group,
    guide_mode,
    is_modifying,
    privacy_level,
}) {
    return {
        current_user,
        guide_group,
        guide_mode,
        is_modifying,
        guide_id: guide.data.id,
        guide_privacy_level: guide.data.privacy_level,
        type: guide.data.type,
        privacy_level,
    };
}

export default connect(mapStateToProps, {
    changeGuideInput,
    fetchGuideGroup,
    resetGuideGroup,
    setDefaultGuidePrivacyLevel,
    changeGuideGroup,
})(Settings);

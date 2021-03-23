import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import axios from 'axios';
import {
  Button,
  Card,
  List,
  Icon,
  Input,
  Form,
  Select,
  Typography,
  notification,
} from 'antd';
import {
  addGroup,
  changeCompanyGroupLevel,
  deleteGroup,
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupLevelData,
  resetGroupLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import AddGroupModal from '../Modals/AddGroupModal';
import DeleteGroupModal from '../Modals/DeleteGroupModal';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import styles from './GroupManagement.module.css';

const { Option } = Select;
const { Text } = Typography;

class GroupManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalOpen: false,
      companyGroupLevel: 0,
      currentlyOpenLevel: null,
      deleteModalOpen: false,
      isFetchingGroupData: false,
      isFetchingLevelData: false,
      isModifying: false,
      isSubmitting: false,
      selectedCompanyId: null,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      tooltipVisible: false,
      tooltipIndex: null,
    };
    this.handleAddSuccess = this.handleAddSuccess.bind(this);
    this.handleDeleteSuccess = this.handleDeleteSuccess.bind(this);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleGroupItemAdd = this.handleGroupItemAdd.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleDeleteModalClose = this.handleDeleteModalClose.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;

    // 시스템 어드민일시 회사 목록 요청
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();

      // 회사 목록이 1개 이상일시 첫번째 회사 선택
      if (request.length > 0) {
        this.fetchGroupData(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.fetchGroupData(company_id);
      this.setState({ selectedCompanyId: company_id });
    }
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.group_level.level_1_data[0]?.id !==
      this.props.group_level.level_1_data[0]?.id
    ) {
      this.props.setGroupLevelItem({
        ...this.props.group_level.level_1_data[0],
      });
    }
  }

  componentWillUnmount() {
    this.props.resetSelectedGroupLevelItem();
  }

  handleSelect(id) {
    this.fetchGroupData(id);
    this.setState({
      companyGroupLevel: this.props.company_group.data.length,
      isModifying: false,
      selectedCompanyId: id,
    });
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetchingGroupData: true });
    await this.props.fetchCompanyGroup(company_id);
    const level1Data = await this.props.fetchGroupLevelData(1, company_id);
    const level2Data =
      level1Data.payload.data?.length > 0
        ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(2, null);
    const level3Data =
      level2Data.payload.data?.length > 0
        ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(3, null);
    const level4Data =
      level3Data.payload.data?.length > 0
        ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(4, null);
    this.setState({
      isFetchingGroupData: false,
      selectedGroupLevel1Item:
        level1Data.payload.data?.length > 0
          ? { ...level1Data.payload.data[0], index: 0 }
          : null,
      selectedGroupLevel2Item:
        level2Data.payload.data?.length > 0
          ? { ...level2Data.payload.data[0], index: 0 }
          : null,
      selectedGroupLevel3Item:
        level3Data.payload.data?.length > 0
          ? { ...level3Data.payload.data[0], index: 0 }
          : null,
      selectedGroupLevel4Item:
        level4Data.payload.data?.length > 0
          ? { ...level4Data.payload.data[0], index: 0 }
          : null,
    });
  }

  async handleAddSuccess(data, level) {
    await this.props.addGroup(data, level);
    const lastIndex = [
      this.props.group_level[`level_${level}_data`].length - 1,
    ];
    this.setState({
      [`selectedGroupLevel${level}Item`]: {
        ...this.props.group_level[`level_${level}_data`][lastIndex],
        index: lastIndex[0],
      },
      addModalOpen: false,
    });

    if (level === 1) {
      this.props.resetGroupLevelData([2, 3, 4]);
    }

    if (level === 2) {
      this.props.resetGroupLevelData([3, 4]);
    }

    if (level === 3) {
      this.props.resetGroupLevelData([4]);
    }

    this.props.setGroupLevelItem({
      ...this.state[`selectedGroupLevel${level}Item`],
      level,
    });
  }

  handleDeleteSuccess(id, level) {
    if (level === 1) {
      this.props.resetGroupLevelData([2, 3, 4]);
      this.setState({
        selectedGroupLevel1Item: null,
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
    }

    if (level === 2) {
      this.props.resetGroupLevelData([3, 4]);
      this.setState({
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
    }

    if (level === 3) {
      this.props.resetGroupLevelData([4]);
      this.setState({
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
    }

    if (level === 4) {
      this.setState({ selectedGroupLevel4Item: null });
    }

    this.props.deleteGroup(id, level);
    this.props.resetSelectedGroupLevelItem();
    this.setState({ deleteModalOpen: false });
  }

  async handleListClick(index, item, level) {
    this.setState({
      isFetchingLevelData: true,
      [`selectedGroupLevel${level}Item`]: { ...item, index },
      tooltipVisible: false,
    });

    if (level === 4) {
      this.setState({ isFetchingLevelData: false });
      return this.props.setGroupLevelItem({ ...item, level: 4 });
    }

    const data = await this.props.fetchGroupLevelData(level + 1, item.id);

    if (level === 1) {
      const level3Data =
        data.payload.data.length > 0
          ? await this.props.fetchGroupLevelData(3, data.payload.data[0].id)
          : await this.props.fetchGroupLevelData(3, null);
      const level4Data =
        level3Data.payload.data.length > 0
          ? await this.props.fetchGroupLevelData(
              4,
              level3Data.payload.data[0].id
            )
          : await this.props.fetchGroupLevelData(4, null);
      this.setState({
        selectedGroupLevel2Item:
          data.payload.data.length > 0
            ? { ...data.payload.data[0], index: 0 }
            : null,
        selectedGroupLevel3Item:
          level3Data.payload.data.length > 0
            ? { ...level3Data.payload.data[0], index: 0 }
            : null,
        selectedGroupLevel4Item:
          level4Data.payload.data.length > 0
            ? { ...level4Data.payload.data[0], index: 0 }
            : null,
      });
    }

    if (level === 2) {
      const level4Data =
        data.payload.data.length > 0
          ? await this.props.fetchGroupLevelData(4, data.payload.data[0].id)
          : await this.props.fetchGroupLevelData(4, null);
      this.setState({
        selectedGroupLevel3Item:
          data.payload.data.length > 0
            ? { ...data.payload.data[0], index: 0 }
            : null,
        selectedGroupLevel4Item:
          level4Data.payload.data.length > 0
            ? { ...level4Data.payload.data[0], index: 0 }
            : null,
      });
    }

    if (level === 3) {
      this.setState({
        selectedGroupLevel4Item:
          data.payload.data.length > 0
            ? { ...data.payload.data[0], index: 0 }
            : null,
      });
    }

    await this.props.setGroupLevelItem({ ...item, level });
    this.setState({ isFetchingLevelData: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const { company_id, is_system_admin } = this.props.current_user.data;
        this.setState({ isSubmitting: true });
        try {
          const groupData = Object.entries(value).map(data => ({
            level: data[0],
            name: data[1],
            company_id: is_system_admin
              ? this.state.selectedCompanyId
              : company_id,
          }));
          const formData = {
            company_id: is_system_admin
              ? this.state.selectedCompanyId
              : company_id,
            data: groupData,
          };
          await axios.put('/api/company_group', formData, authorizeRequest());
          notification.success({ message: 'Company group has been updated' });
        } catch (err) {
          notification.error({ message: 'Company group could not be updated' });
        }
        this.setState({ isModifying: false, isSubmitting: false });
      }
    });
  }

  handleGroupItemAdd() {
    const { form } = this.formRef.props;
    const parentLevel = this.state[
      `selectedGroupLevel${this.state.currentlyOpenLevel - 1}Item`
    ];

    form.validateFields(async (err, { item_name }) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const {
          current_user: {
            data: { company_id, is_system_admin },
          },
        } = this.props;
        const group_company_id = is_system_admin
          ? this.state.selectedCompanyId
          : company_id;
        try {
          const request = await axios.post(
            '/api/group_level',
            {
              group_company_id,
              level: this.state.currentlyOpenLevel,
              parent_id:
                this.state.currentlyOpenLevel === 1 ? null : parentLevel.id,
              name: item_name,
              description: '',
            },
            authorizeRequest()
          );
          this.handleAddSuccess(request.data, this.state.currentlyOpenLevel);
          notification.success({ message: 'Group level item has been added' });
        } catch (err) {
          notification.error({ message: 'Group level item cannot be added' });
        }
        this.setState({ isSubmitting: false });
      }
    });
  }

  handleOnSelect(value) {
    this.setState({ companyGroupLevel: value, isModifying: true });
    this.props.changeCompanyGroupLevel(value);
  }

  handleAddModalOpen() {
    this.setState({ addModalOpen: false });
  }

  handleDeleteModalClose() {
    this.setState({ deleteModalOpen: false });
  }

  groupItemFormRef = formRef => (this.formRef = formRef);

  renderGroupLevelCard() {
    const {
      company_group: { data },
      form: { getFieldDecorator },
    } = this.props;

    return data.map(({ level, name }, index) => (
      <div key={index} className={styles.CardContainer}>
        <div className={styles.CardHeaderContainer}>
          <Text strong>Level {level}</Text>
          <div className={styles.CardHeader}>
            <Text strong>
              {this.props.group_level[`level_${index + 1}_data`].length} item(s)
            </Text>
            <Tooltip
              title={
                this.state.tooltipVisible && this.state.tooltipIndex === index
                  ? 'Please select a parent first'
                  : ''
              }
            >
              <Button
                className={styles.AddItemBtn}
                disabled={
                  this.props.buttons.find(
                    ({ feature_id }) => feature_id === 6242
                  )
                    ? false
                    : true
                }
                icon='plus'
                shape='circle'
                type='primary'
                onClick={() => {
                  if (this.state[`selectedGroupLevel${index}Item`] === null) {
                    this.setState({
                      tooltipVisible: true,
                      tooltipIndex: index,
                    });
                  } else {
                    this.setState({
                      addModalOpen: true,
                      currentlyOpenLevel: index + 1,
                      tooltipVisible: false,
                    });
                  }
                }}
              />
            </Tooltip>
          </div>
        </div>
        <Form.Item>
          {getFieldDecorator(`${level}`, {
            rules: [{ required: true, message: 'Please enter the group name' }],
            initialValue: name,
          })(
            <Input
              autoComplete='off'
              disabled={
                this.props.buttons.find(({ feature_id }) => feature_id === 6243)
                  ? false
                  : true
              }
              onChange={() => this.setState({ isModifying: true })}
            />
          )}
        </Form.Item>
        <Card className={styles.GroupCard} hoverable={false}>
          {this.renderGroupLevelData(index + 1)}
        </Card>
      </div>
    ));
  }

  renderGroupLevelData(level) {
    const isActive = index =>
      this.state[`selectedGroupLevel${level}Item`]?.index === index;

    return (
      <List
        dataSource={this.props.group_level[`level_${level}_data`]}
        loading={{
          delay: 500,
          indicator: <Icon type='loading' />,
          spinning: this.state.isFetchingLevelData,
        }}
        renderItem={(item, index) => (
          <div className={styles.ListContainer}>
            <Text
              className={
                isActive(index)
                  ? `${styles.ListItem} ${styles.ActiveItem}`
                  : styles.ListItem
              }
              onClick={() => this.handleListClick(index, item, level)}
            >
              {item.name}
            </Text>
            {this.renderActions(index, item, level)}
          </div>
        )}
      />
    );
  }

  renderActions(index, item, level) {
    const isActive =
      this.state[`selectedGroupLevel${level}Item`]?.index === index;

    if (isActive) {
      return (
        <div className={styles.ButtonContainer}>
          <Button
            ghost
            disabled={
              this.props.buttons.find(({ feature_id }) => feature_id === 6244)
                ? false
                : true
            }
            icon='close'
            shape='circle'
            type='danger'
            onClick={() => {
              this.props.setGroupLevelItem({ ...item, level });
              this.setState({
                currentlyOpenLevel: level,
                deleteModalOpen: true,
                tooltipVisible: false,
                [`selectedGroupLevel${level}Item`]: { ...item, index },
              });
            }}
          />
        </div>
      );
    }

    return null;
  }

  renderLoader() {
    return <Loader height='100%' delay={500} tip='' />;
  }

  renderContent() {
    const {
      addModalOpen,
      currentlyOpenLevel,
      deleteModalOpen,
      isFetchingGroupData,
      isModifying,
      isSubmitting,
    } = this.state;
    const parentLevel = this.state[
      `selectedGroupLevel${currentlyOpenLevel - 1}Item`
    ];
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.company_group.is_fetching || isFetchingGroupData}
          onSelect={this.handleSelect}
        />
        <Form.Item label='Company Group Level'>
          <Select
            className={styles.Input}
            disabled={this.props.company_group.is_fetching}
            loading={this.props.company_group.is_fetching}
            value={this.props.company_group.data.length}
            onSelect={this.handleOnSelect}
          >
            <Option value={1}>1</Option>
            <Option value={2}>2</Option>
            <Option value={3}>3</Option>
            <Option value={4}>4</Option>
          </Select>
        </Form.Item>
        <React.Fragment>
          <Form className={styles.FormContainer}>
            {this.renderGroupLevelCard()}
          </Form>
          <AddGroupModal
            isSubmitting={this.state.isSubmitting}
            level={currentlyOpenLevel}
            parentLevel={parentLevel}
            onOk={this.handleGroupItemAdd}
            onCancel={this.handleAddModalOpen}
            visible={addModalOpen}
            wrappedComponentRef={this.groupItemFormRef}
          />
          <DeleteGroupModal
            onOk={this.handleDeleteModalClose}
            onCancel={this.handleDeleteModalClose}
            onDeleteSuccess={this.handleDeleteSuccess}
            visible={deleteModalOpen}
          />
        </React.Fragment>
        <Button
          className={styles.SaveBtn}
          disabled={
            this.props.buttons.find(({ feature_id }) => feature_id === 6243) &&
            isModifying
              ? false
              : true
          }
          htmlType='submit'
          icon={isSubmitting ? 'loading' : 'save'}
          type='primary'
          onClick={this.handleFormSubmit}
        >
          Save
        </Button>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  current_user,
  company_group,
  group_level,
}) {
  return {
    buttons: current_user.data.menu.buttons,
    companies,
    current_user,
    company_group,
    group_level,
  };
}

export default connect(mapStateToProps, {
  addGroup,
  changeCompanyGroupLevel,
  deleteGroup,
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupLevelData,
  resetGroupLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
})(Form.create({ name: 'company-group' })(GroupManagement));

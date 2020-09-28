import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import {
  Button,
  Card,
  List,
  Icon,
  Input,
  Tooltip,
  Result,
  Form,
  Select,
  notification,
} from 'antd';
import {
  addGroup,
  changeCompanyGroupLevel,
  deleteGroup,
  fetchCompanyGroup,
  fetchGroupLevelData,
  resetLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import { authorizeRequest } from '../../utils/token';
import AddGroupModal from '../Modals/AddGroupModal';
import DeleteGroupModal from '../Modals/DeleteGroupModal';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import styles from './GroupList.module.css';

const { Option } = Select;

class GroupSetup extends Component {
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
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) {
      this.fetchGroupData(this.props.filtered_company_id);
      this.setState({ selectedCompanyId: this.props.filtered_company_id });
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

    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.fetchGroupData(this.props.filtered_company_id);
      this.setState({
        companyGroupLevel: this.props.company_group.data.length,
        isModifying: false,
        selectedCompanyId: this.props.filtered_company_id,
      });
    }
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetchingGroupData: true });
    await this.props.fetchCompanyGroup(company_id);
    const level1Data = await this.props.fetchGroupLevelData(1, company_id);
    const level2Data =
      level1Data.payload.data.length > 0
        ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(2, null);
    const level3Data =
      level2Data.payload.data.length > 0
        ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(3, null);
    const level4Data =
      level3Data.payload.data.length > 0
        ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id)
        : await this.props.fetchGroupLevelData(4, null);
    this.setState({
      isFetchingGroupData: false,
      selectedGroupLevel1Item:
        level1Data.payload.data.length > 0
          ? { ...level1Data.payload.data[0], index: 0 }
          : null,
      selectedGroupLevel2Item:
        level2Data.payload.data.length > 0
          ? { ...level2Data.payload.data[0], index: 0 }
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
      this.props.resetLevelData(2);
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
    }

    if (level === 2) {
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
    }

    if (level === 3) {
      this.props.resetLevelData(4);
    }

    this.props.setGroupLevelItem({
      ...this.state[`selectedGroupLevel${level}Item`],
      level,
    });
  }

  handleDeleteSuccess(id, level) {
    if (level === 1) {
      this.props.resetLevelData(2);
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
      this.setState({
        selectedGroupLevel1Item: null,
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
    }

    if (level === 2) {
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
      this.setState({
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
    }

    if (level === 3) {
      this.props.resetLevelData(4);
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
              ? this.props.filtered_company_id
              : company_id,
          }));
          const formData = {
            company_id: is_system_admin
              ? this.props.filtered_company_id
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
          filtered_company_id,
        } = this.props;
        const group_company_id = is_system_admin
          ? filtered_company_id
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
      company_group: { data, is_fetching },
      form: { getFieldDecorator },
    } = this.props;

    if (!is_fetching && data.length === 0) {
      return (
        <Result
          className={styles.NoGroupResult}
          status='warning'
          title='Company group has not been set up. Please contact the system administrator.'
        />
      );
    }

    return data.map(({ level, name }, index) => (
      <div key={index} className={styles.CardContainer}>
        <div className={styles.CardHeaderContainer}>
          <h3>Level {level}</h3>
          <div className={styles.CardHeader}>
            <h3>
              {this.props.group_level[`level_${index + 1}_data`].length} item(s)
            </h3>
            <Tooltip
              visible={
                this.state.tooltipVisible && this.state.tooltipIndex === index
              }
              title='Please select a parent first'
            >
              <Button
                className={styles.AddItemBtn}
                icon='plus'
                shape='circle'
                size='small'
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
            <p
              className={
                isActive(index)
                  ? `${styles.ListItem} ${styles.ActiveItem}`
                  : styles.ListItem
              }
              onClick={() => this.handleListClick(index, item, level)}
            >
              {item.name}
            </p>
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
            icon='delete'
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

  render() {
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
    const { is_fetching } = this.props.company_group;
    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={is_fetching || isFetchingGroupData} />
        {is_fetching || isFetchingGroupData ? (
          <Loader
            height='100%'
            delay={500}
            tip='Please wait while fetching company group data...'
          />
        ) : (
          <>
            <Form.Item label='Company Group Level'>
              <Select
                className={styles.Input}
                value={this.props.company_group.data.length}
                onSelect={this.handleOnSelect}
              >
                <Option value={1}>1</Option>
                <Option value={2}>2</Option>
                <Option value={3}>3</Option>
                <Option value={4}>4</Option>
              </Select>
            </Form.Item>
            <>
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
            </>
            <Button
              className={styles.SaveBtn}
              disabled={!isModifying}
              htmlType='submit'
              icon={isSubmitting ? 'loading' : 'save'}
              type='primary'
              onClick={this.handleFormSubmit}
            >
              Save
            </Button>
          </>
        )}
      </div>
    );
  }
}

function mapStateToProps({
  current_user,
  company_group,
  filtered_company_id,
  group_level,
}) {
  return {
    current_user,
    company_group,
    filtered_company_id,
    group_level,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    addGroup,
    changeCompanyGroupLevel,
    deleteGroup,
    fetchCompanyGroup,
    fetchGroupLevelData,
    resetLevelData,
    resetSelectedGroupLevelItem,
    setGroupLevelItem,
  })(Form.create({ name: 'company-group' })(GroupSetup))
);

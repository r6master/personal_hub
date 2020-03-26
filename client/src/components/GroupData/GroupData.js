import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, List, Icon, Tooltip, Result, Divider, Form, Select } from 'antd';
import { fetchCompanyGroup, fetchCompanyList, fetchGroupLevelData, resetLevelData, setGroupLevelItem } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import styles from './GroupData.module.css';
import AddGroupModal from '../Modals/AddGroupModal';
import DeleteGroupModal from '../Modals/DeleteGroupModal';
import ModifyGroupModal from '../Modals/ModifyGroupModal';
import Loader from '../Loader';

const { Option } = Select;

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalOpen: false,
      currentlyOpenLevel: null,
      deleteModalOpen: false,
      isFetching: false,
      modifyModalOpen: false,
      selectedCompanyId: this.props.current_user.data.is_admin ? 1 : this.props.current_user.data.company_id,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      tooltipVisible: false,
      tooltipIndex: null
    };
    this.handleAddSuccess = this.handleAddSuccess.bind(this);
    this.handleModifySuccess = this.handleModifySuccess.bind(this);
    this.handleDeleteSuccess = this.handleDeleteSuccess.bind(this);
  }

  componentDidMount() {
    this.fetchGroupData(this.state.selectedCompanyId);
    this.props.fetchCompanyList();
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetching: true });
    await this.props.fetchCompanyGroup(company_id);
    const level1Data = await this.props.fetchGroupLevelData(1, company_id);
    const level2Data = level1Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : await this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
    const level4Data = level3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
    this.setState({
      isFetching: false,
      selectedGroupLevel1Item: { ...level1Data.payload.data[0], index: 0 },
      selectedGroupLevel2Item: { ...level2Data.payload.data[0], index: 0 },
      selectedGroupLevel3Item: { ...level3Data.payload.data[0], index: 0 },
      selectedGroupLevel4Item: { ...level4Data.payload.data[0], index: 0 }
    });
  }

  async handleAddSuccess(company_id, currentlyOpenLevel, parentLevel) {
    let data;
    if (currentlyOpenLevel === 1) {
      data = await this.props.fetchGroupLevelData(1, company_id);
    } else {
      data = await this.props.fetchGroupLevelData(currentlyOpenLevel, parentLevel.id);
    }

    const lastIndex = [data.payload.data.length - 1];

    this.setState({
      [`selectedGroupLevel${currentlyOpenLevel}Item`]: { ...data.payload.data[lastIndex], index: lastIndex[0] },
      addModalOpen: false
    });

    if (currentlyOpenLevel === 1) {
      this.props.resetLevelData(2);
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
    }

    if (currentlyOpenLevel === 2) {
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
    }

    if (currentlyOpenLevel === 3) {
      this.props.resetLevelData(4);
    }
  }

  async handleModifySuccess(company_id, currentlyOpenLevel, parentLevel) {
    let data;
    if (currentlyOpenLevel === 1) {
      data = await this.props.fetchGroupLevelData(1, company_id);
    } else {
      data = await this.props.fetchGroupLevelData(currentlyOpenLevel, parentLevel.id);
    }

    const modifiedData = data.payload.data.find(({ id }) => id === this.state[`selectedGroupLevel${currentlyOpenLevel}Item`].id);
    const index = data.payload.data.findIndex(({ id }) => id === modifiedData.id);
    this.setState({
      [`selectedGroupLevel${currentlyOpenLevel}Item`]: { ...modifiedData, index },
      modifyModalOpen: false
    });
  }

  handleDeleteSuccess(currentlyOpenLevel, parentLevel) {
    this.setState({ deleteModalOpen: false });

    if (currentlyOpenLevel === 1) {
      return this.fetchGroupData(this.state.selectedCompanyId);
    }

    if (currentlyOpenLevel === 2) {
      this.props.resetLevelData(2);
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
      this.setState({ selectedGroupLevel2Item: null, selectedGroupLevel3Item: null, selectedGroupLevel4Item: null });
    }

    if (currentlyOpenLevel === 3) {
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
      this.setState({ selectedGroupLevel3Item: null, selectedGroupLevel4Item: null });
    }

    if (currentlyOpenLevel === 4) {
      this.props.resetLevelData(4);
      this.setState({ selectedGroupLevel4Item: null });
    }

    this.props.fetchGroupLevelData(currentlyOpenLevel, parentLevel.id);
  }

  async handleListOnClick(index, item, level) {
    this.setState({
      [`selectedGroupLevel${level}Item`]: { ...item, index },
      tooltipVisible: false
    });

    if (level === 4) {
      return this.props.setGroupLevelItem({ ...item, level: 4 });
    }

    const data = await this.props.fetchGroupLevelData(level + 1, item.id);

    if (level === 1) {
      const level3 = data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
      const level4 = level3.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
      this.setState({
        selectedGroupLevel2Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null,
        selectedGroupLevel3Item: level3.payload.data.length > 0 ? { ...level3.payload.data[0], index: 0 } : null,
        selectedGroupLevel4Item: level4.payload.data.length > 0 ? { ...level4.payload.data[0], index: 0 } : null
      });
    }

    if (level === 2) {
      const level4 = data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
      this.setState({
        selectedGroupLevel3Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null,
        selectedGroupLevel4Item: level4.payload.data.length > 0 ? { ...level4.payload.data[0], index: 0 } : null
      });
    }

    if (level === 3) {
      this.setState({ selectedGroupLevel4Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null });
    }

    await this.props.setGroupLevelItem({ ...item, level });
  }

  renderGroupLevelCard() {
    const { company_group: { data, is_fetching } } = this.props;

    if (this.state.isFetching) {
      return <Loader height={'73vh'} delay={500} tip='Please wait while fetching company group data...' />;
    }

    if (!is_fetching && data.length === 0) {
      return (
        <Result
          className={styles.NoGroupResult}
          status='warning'
          title='Company group has not been set up. Please contact the system administrator.'
        />
      );
    }

    return data.map(({ name }, index) => (
      <div
        key={index}
        className={styles.CardContainer}
      >
        <div className={styles.CardHeaderContainer}>
          <div>
            <h3>{`Level ${index + 1}: ${name}`}</h3>
            <p>{this.props.group_level[`level_${index + 1}_data`].length} item(s)</p>
          </div>
          <Tooltip
            visible={this.state.tooltipVisible && this.state.tooltipIndex === index}
            title='Please select a parent first'
          >
            <Button
              icon='plus'
              shape='circle'
              onClick={() => {
                if (this.state[`selectedGroupLevel${index}Item`] === null) {
                  this.setState({ tooltipVisible: true, tooltipIndex: index });
                } else {
                  this.setState({ addModalOpen: true, currentlyOpenLevel: index + 1, tooltipVisible: false });
                }
              }}
            />
          </Tooltip>
        </div>
        <Card
          className={styles.GroupCard}
          hoverable={false}
        >
          {this.renderGroupLevelData(index + 1)}
        </Card>
      </div>
    ));
  }

  renderGroupLevelData(level) {
    const isActive = index => this.state[`selectedGroupLevel${level}Item`] && this.state[`selectedGroupLevel${level}Item`].index === index;

    return (
      <List
        dataSource={this.props.group_level[`level_${level}_data`]}
        loading={{
          delay: 500,
          indicator: <Icon type='loading' />,
          spinning: this.props.group_level[`is_fetching_level_${level}_data`]
        }}
        renderItem={(item, index) => (
          <div className={styles.ListContainer}>
            <p
              className={isActive(index) ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
              onClick={() => this.handleListOnClick(index, item, level)}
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
    const isActive = this.state[`selectedGroupLevel${level}Item`] && this.state[`selectedGroupLevel${level}Item`].index === index;

    if (isActive) {
      return (
        <div className={styles.ButtonContainer}>
          <Button
            icon='edit'
            shape='circle'
            type='primary'
            onClick={() => {
              this.props.setGroupLevelItem({ ...item, level });
              this.setState({
                currentlyOpenLevel: level,
                modifyModalOpen: true,
                tooltipVisible: false,
                [`selectedGroupLevel${level}Item`]: { ...item, index }
              });
            }}
          />
          <Divider type='vertical' />
          <Button
            ghost
            icon='delete'
            shape='circle'
            type='danger'
            onClick={() => {
              this.props.setGroupLevelItem({ ...item, level });
              this.setState({
                currentlyOpenLevel: level,
                deleteModalOpen: true,
                tooltipVisible: false,
                [`selectedGroupLevel${level}Item`]: { ...item, index }
              });
            }}
          />
        </div>
      );
    }

    return null;
  }

  renderCompanyInputField() {
    const { company_list, current_user } = this.props;
    return (
      <Form.Item label='Company'>
        {this.props.form.getFieldDecorator('company_id', {
          initialValue: company_list.data[0] && !current_user.data.company_name ? company_list.data[0].name : current_user.data.company_name
        })(
          <Select
            showSearch
            className={styles.CompanyDropdown}
            disabled={this.props.current_user.data.role !== 'ADMIN' ? true : false}
            filterOption={(input, option) => option.key.includes(input.toLowerCase())}
            notFoundContent={null}
            onSelect={company_id => {
              this.fetchGroupData(company_id);
              this.setState({ selectedCompanyId: company_id });
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
          </Select>
        )}
      </Form.Item>
    );
  }

  render() {
    const { addModalOpen, currentlyOpenLevel, deleteModalOpen, modifyModalOpen } = this.state;
    const parentLevel = this.state[`selectedGroupLevel${currentlyOpenLevel - 1}Item`];

    return (
      <>
        {this.renderCompanyInputField()}
        <div className={styles.Container}>
          {this.renderGroupLevelCard()}
          <AddGroupModal
            level={currentlyOpenLevel}
            parentLevel={parentLevel}
            selectedCompanyId={this.state.selectedCompanyId}
            onOk={() => this.setState({ addModalOpen: false })}
            onCancel={() => this.setState({ addModalOpen: false })}
            onAddSuccess={() => this.handleAddSuccess(this.state.selectedCompanyId, currentlyOpenLevel, parentLevel)}
            visible={addModalOpen}
          />
          <ModifyGroupModal
            onOk={() => this.setState({ modifyModalOpen: false })}
            onCancel={() => this.setState({ modifyModalOpen: false })}
            onModifySuccess={() => this.handleModifySuccess(this.state.selectedCompanyId, currentlyOpenLevel, parentLevel)}
            visible={modifyModalOpen}
          />
          <DeleteGroupModal
            onOk={() => this.setState({ deleteModalOpen: false })}
            onCancel={() => this.setState({ deleteModalOpen: false })}
            onDeleteSuccess={() => this.handleDeleteSuccess(currentlyOpenLevel, parentLevel)}
            visible={deleteModalOpen}
          />
        </div>
      </>
    );
  }
}

function mapStateToProps({ company_list, current_user, company_group, group_level }) {
  return {
    company_list,
    current_user,
    company_group,
    group_level
  };
}

export default requireAdmin(connect(mapStateToProps, { fetchCompanyGroup, fetchCompanyList, fetchGroupLevelData, resetLevelData, setGroupLevelItem })(Form.create({ name: 'company-group' })(GroupSetup)));
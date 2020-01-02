import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, List, Tooltip, Result } from 'antd';
import { fetchCompanyGroup, fetchGroupLevelData, resetLevelData, setGroupLevelItem } from '../../actions';
import styles from './GroupTreeSetup.module.css';
import Loader from '../Loader';
import AddGroupModal from '../GroupModal/AddGroupModal';
import DeleteGroupModal from '../GroupModal/DeleteGroupModal';
import ModifyGroupModal from '../GroupModal/ModifyGroupModal';

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalOpen: false,
      currentlyOpenLevel: null,
      deleteModalOpen: false,
      modifyModalOpen: false,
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

  async componentDidMount() {
    this.fetchGroupData();
  }

  async fetchGroupData() {
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
    const level1Data = await this.props.fetchGroupLevelData(1, this.props.current_user.data.company_id);
    const level2Data = await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id);
    const level3Data = await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id);
    const level4Data = await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id);
    this.setState({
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
      return this.fetchGroupData();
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

  renderGroupLevelCard() {
    if (this.props.company_group.is_fetching) {
      return <Loader />;
    }

    if (this.props.company_group.data.length === 0) {
      return (
        <Result
          status='warning'
          title='Company group has not been set up. Please contact the system administrator.'
          style={{ margin: 'auto' }}
        />
      );
    }

    return this.props.company_group.data.map(({ name }, index) => (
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
          hoverable={false}
          className={styles.GroupCard}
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
        loading={this.props.group_level[`is_fetching_level_${level}_data`]}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(level, index, item)}
            className={isActive(index) ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              if (level === 1) {
                const level2Data = await this.props.fetchGroupLevelData(2, item.id);
                const level3Data = level2Data.payload.data.length > 0
                  ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id)
                  : await this.props.fetchGroupLevelData(3, null);
                const level4Data = level3Data.payload.data.length > 0
                  ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id)
                  : await this.props.fetchGroupLevelData(4, null);
                this.props.setGroupLevelItem({ ...item, level: 1 });
                this.setState({
                  selectedGroupLevel1Item: { ...item, index },
                  selectedGroupLevel2Item: { ...level2Data.payload.data[0], index: 0 },
                  selectedGroupLevel3Item: level3Data.payload.data.length > 0 ? { ...level3Data.payload.data[0], index: 0 } : null,
                  selectedGroupLevel4Item: level4Data.payload.data.length > 0 ? { ...level4Data.payload.data[0], index: 0 } : null,
                  tooltipVisible: false
                });
              }

              if (level === 2) {
                const level3Data = await this.props.fetchGroupLevelData(3, item.id);
                const level4Data = level3Data.payload.data.length > 0
                  ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id)
                  : await this.props.fetchGroupLevelData(4, null);
                this.props.setGroupLevelItem({ ...item, level: 2 });
                this.setState({
                  selectedGroupLevel2Item: { ...item, index },
                  selectedGroupLevel3Item: level3Data.payload.data.length > 0 ? { ...level3Data.payload.data[0], index: 0 } : null,
                  selectedGroupLevel4Item: level4Data.payload.data.length > 0 ? { ...level4Data.payload.data[0], index: 0 } : null,
                  tooltipVisible: false
                });
              }

              if (level === 3) {
                const level4Data = await this.props.fetchGroupLevelData(4, item.id);
                this.props.setGroupLevelItem({ ...item, level: 3 });
                this.setState({
                  selectedGroupLevel3Item: { ...item, index },
                  selectedGroupLevel4Item: level4Data.payload.data.length > 0 ? { ...level4Data.payload.data[0], index: 0 } : null,
                  tooltipVisible: false
                });
              }

              if (level === 4) {
                this.props.setGroupLevelItem({ ...item, level: 4 });
                this.setState({
                  selectedGroupLevel4Item: { ...item, index },
                  tooltipVisible: false
                });
              }
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderActions(level, index) {
    const isActive = this.state[`selectedGroupLevel${level}Item`] && this.state[`selectedGroupLevel${level}Item`].index === index;

    if (isActive) {
      return [
        <Button
          ghost
          icon='edit'
          type='primary'
          onClick={() => this.setState({ currentlyOpenLevel: level, modifyModalOpen: true })}
        />,
        < Button
          ghost
          icon='delete'
          type='danger'
          onClick={() => this.setState({ currentlyOpenLevel: level, deleteModalOpen: true })}
        />
      ];
    }

    return null;
  }

  render() {
    const { addModalOpen, currentlyOpenLevel, deleteModalOpen, modifyModalOpen } = this.state;
    const { company_id } = this.props.current_user.data;
    const parentLevel = this.state[`selectedGroupLevel${currentlyOpenLevel - 1}Item`];

    return (
      <div className={styles.Container}>
        {this.renderGroupLevelCard()}
        <AddGroupModal
          visible={addModalOpen}
          level={currentlyOpenLevel}
          parentLevel={parentLevel}
          onOk={() => this.setState({ addModalOpen: false })}
          onCancel={() => this.setState({ addModalOpen: false })}
          onAddSuccess={() => this.handleAddSuccess(company_id, currentlyOpenLevel, parentLevel)}
        />
        <ModifyGroupModal
          visible={modifyModalOpen}
          onOk={() => this.setState({ modifyModalOpen: false })}
          onCancel={() => this.setState({ modifyModalOpen: false })}
          onModifySuccess={() => this.handleModifySuccess(company_id, currentlyOpenLevel, parentLevel)}
        />
        <DeleteGroupModal
          visible={deleteModalOpen}
          onOk={() => this.setState({ deleteModalOpen: false })}
          onCancel={() => this.setState({ deleteModalOpen: false })}
          onDeleteSuccess={() => this.handleDeleteSuccess(currentlyOpenLevel, parentLevel)}
        />
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchGroupLevelData, resetLevelData, setGroupLevelItem })(GroupSetup);
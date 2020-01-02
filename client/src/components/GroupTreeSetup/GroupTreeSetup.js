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
      selectedGroupLevel1: null,
      selectedGroupLevel2: null,
      selectedGroupLevel3: null,
      selectedGroupLevel4: null,
      tooltipVisible: false,
      tooltipIndex: null
    };
  }

  async componentDidMount() {
    this.fetchGroupData();
  }

  async fetchGroupData() {
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
    await this.props.fetchGroupLevelData(1, this.props.current_user.data.company_id);
    await this.props.resetLevelData(2);
    await this.props.resetLevelData(3);
    await this.props.resetLevelData(4);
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
                if (this.state[`selectedGroupLevel${index}`] === null) {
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
          {this[`renderGroupLevel${index + 1}Data`]()}
        </Card>
      </div>
    ));
  }

  renderGroupLevel1Data() {
    return (
      <List
        dataSource={this.props.group_level.level_1_data}
        loading={this.props.group_level.is_fetching_level_1_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(1, index, item)}
            className={this.state.selectedGroupLevel1 && this.state.selectedGroupLevel1.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
          >
            <List.Item.Meta
              title={item.name}
              onClick={async () => {
                this.setState({ selectedGroupLevel1: { ...item, index }, selectedGroupLevel2: null, selectedGroupLevel3: null, selectedGroupLevel4: null, tooltipVisible: false });
                await this.props.setGroupLevelItem({ ...item, level: 1 });
                await this.props.fetchGroupLevelData(2, item.id);
                await this.props.resetLevelData(3);
                await this.props.resetLevelData(4);
              }}
            />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel2Data() {
    return (
      <List
        dataSource={this.props.group_level.level_2_data}
        loading={this.props.group_level.is_fetching_level_2_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(2, index, item)}
            className={this.state.selectedGroupLevel2 && this.state.selectedGroupLevel2.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
          >
            <List.Item.Meta
              title={item.name}
              onClick={async () => {
                this.setState({ selectedGroupLevel2: { ...item, index }, selectedGroupLevel3: null, selectedGroupLevel4: null, tooltipVisible: false });
                await this.props.setGroupLevelItem({ ...item, level: 2 });
                await this.props.fetchGroupLevelData(3, item.id);
                await this.props.resetLevelData(4);
              }}
            />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel3Data() {
    return (
      <List
        dataSource={this.props.group_level.level_3_data}
        loading={this.props.group_level.is_fetching_level_3_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(3, index, item)}
            className={this.state.selectedGroupLevel3 && this.state.selectedGroupLevel3.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
          >
            <List.Item.Meta
              title={item.name}
              onClick={async () => {
                this.setState({ selectedGroupLevel3: { ...item, index }, selectedGroupLevel4: null, tooltipVisible: false });
                await this.props.setGroupLevelItem({ ...item, level: 3 });
                await this.props.fetchGroupLevelData(4, item.id);
              }}
            />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel4Data() {
    return (
      <List
        dataSource={this.props.group_level.level_4_data}
        loading={this.props.group_level.is_fetching_level_4_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(4, index, item)}
            className={this.state.selectedGroupLevel4 && this.state.selectedGroupLevel4.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
          >
            <List.Item.Meta
              title={item.name}
              onClick={() => {
                this.setState({ selectedGroupLevel4: { ...item, index }, tooltipVisible: false });
                this.props.setGroupLevelItem({ ...item, level: 4 });
              }}
            />
          </List.Item>
        )}
      />
    );
  }

  renderActions(level, index) {
    if (this.state[`selectedGroupLevel${level}`] && this.state[`selectedGroupLevel${level}`].index === index) {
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
    const parentLevel = this.state[`selectedGroupLevel${currentlyOpenLevel - 1}`];

    return (
      <div className={styles.Container}>
        {this.renderGroupLevelCard()}
        <AddGroupModal
          visible={addModalOpen}
          level={currentlyOpenLevel}
          parentLevel={parentLevel}
          onOk={() => this.setState({ addModalOpen: false })}
          onCancel={() => this.setState({ addModalOpen: false })}
          onAddSuccess={() => {
            if (currentlyOpenLevel === 1) {
              this.props.fetchGroupLevelData(1, company_id);
            } else {
              this.props.fetchGroupLevelData(currentlyOpenLevel, parentLevel.id);
            }
            this.setState({ addModalOpen: false });
          }}
        />
        <DeleteGroupModal
          visible={deleteModalOpen}
          onOk={() => this.setState({ deleteModalOpen: false })}
          onCancel={() => this.setState({ deleteModalOpen: false })}
          onDeleteSuccess={() => {
            if (currentlyOpenLevel === 1) {
              this.fetchGroupData();
            }

            if (currentlyOpenLevel === 2) {
              this.props.fetchGroupLevelData(2, parentLevel.id);
              this.props.resetLevelData(3);
              this.props.resetLevelData(4);
            }

            if (currentlyOpenLevel === 3) {
              this.props.fetchGroupLevelData(3, parentLevel.id);
              this.props.resetLevelData(4);
            }

            if (currentlyOpenLevel === 4) {
              this.props.fetchGroupLevelData(4, parentLevel.id);
            }

            this.setState({ deleteModalOpen: false });
          }}
        />
        <ModifyGroupModal
          visible={modifyModalOpen}
          onOk={() => this.setState({ modifyModalOpen: false })}
          onCancel={() => this.setState({ modifyModalOpen: false })}
          onModifySuccess={() => {
            if (currentlyOpenLevel === 1) {
              this.props.fetchGroupLevelData(1, company_id);
            } else {
              this.props.fetchGroupLevelData(currentlyOpenLevel, parentLevel.id);
            }
            this.setState({ modifyModalOpen: false });
          }}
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
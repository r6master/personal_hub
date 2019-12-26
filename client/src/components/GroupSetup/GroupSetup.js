import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';
import { Button, Card, List, Modal, Form, Input, message, Divider } from 'antd';
import * as actions from '../../actions';
import styles from './GroupSetup.module.css';

const levelNameInput = ({ input }) => {
  return (
    <Input
      {...input}
      autoComplete='off'
      style={{ width: '10rem' }}
    />
  );
};

const token = localStorage.getItem('token');

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGroupLevel1: 0,
      selectedGroupLevel2: 0,
      selectedGroupLevel3: 0,
      selectedGroupLevel4: 0,
      modifyModalOpen: false,
      deleteModalOpen: false
    };
    this.handleNewFormSubmit = this.handleNewFormSubmit.bind(this);
    this.handleFormEdit = this.handleFormEdit.bind(this);
    this.fetchGroupLevelData = this.fetchGroupLevelData.bind(this);
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
    this.renderGroupLevel1Data = this.renderGroupLevel1Data.bind(this);
    this.renderGroupLevel2Data = this.renderGroupLevel2Data.bind(this);
    this.renderGroupLevel3Data = this.renderGroupLevel3Data.bind(this);
    this.renderGroupLevel4Data = this.renderGroupLevel4Data.bind(this);
    this.renderActions = this.renderActions.bind(this);
    this.renderModal = this.renderModal.bind(this);
  }

  async componentDidMount() {
    this.fetchGroupLevelData();
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  async handleNewFormSubmit(value) {
    const { name, ...newLevel } = value;
    const level = parseInt(Object.keys(newLevel)[0]);
    const levelValue = Object.values(newLevel)[0];

    try {
      if (level === 1) {
        await axios.post('/api/group_level', { level, id: this.props.current_user.data.company_id, name: levelValue, description: '' }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('/api/group_level', { level, id: this.props.group_level.selected_group_level_item.id, name: levelValue, description: '' }, { headers: { Authorization: `Bearer ${token}` } });
      }

      await this.props.reset();
      await this.fetchGroupLevelData();
      await this.setState({
        selectedGroupLevel1: 0,
        selectedGroupLevel2: 0,
        selectedGroupLevel3: 0,
        selectedGroupLevel4: 0
      });
      message.success('Group level item has been added successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be added.');
    }
  }

  async handleFormEdit({ name }) {
    const { id, level } = this.props.group_level.selected_group_level_item;

    try {
      await axios.put(`/api/group_level?level=${level}`, { name, id }, { headers: { Authorization: `Bearer ${token}` } });
      await this.props.reset();
      await this.fetchGroupLevelData();
      await this.setState({
        modifyModalOpen: false,
        selectedGroupLevel1: 0,
        selectedGroupLevel2: 0,
        selectedGroupLevel3: 0,
        selectedGroupLevel4: 0
      });
      message.success('Group level item has been updated successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be updated.');
    }
  }

  async fetchGroupLevelData() {
    await this.props.fetchGroupLevel1Data(this.props.current_user.data.company_id);
    await this.props.fetchGroupLevel2Data(this.props.group_level.level_1_data[0].id);
    await this.props.fetchGroupLevel3Data(this.props.group_level.level_2_data[0].id);
    await this.props.fetchGroupLevel4Data(this.props.group_level.level_3_data[0].id);
    await this.props.setGroupLevelItem({ ...this.props.group_level.level_1_data[0], level: 1 });
  }

  renderGroupLevelCard() {
    const levels = Array(this.props.company_group.data.length).fill();
    return levels.map((_level, index) => (
      <div key={index + 1}>
        <Card
          hoverable={false}
          title={`Level ${index + 1}`}
          style={{ width: '20rem' }}
        >
          {this[`renderGroupLevel${index + 1}Data`]()}
        </Card>
        <Divider />
        <p>{this.props.group_level[`level_${index + 1}_data`].length} item(s)</p>
        <Form
          layout='inline'
          onSubmit={this.props.handleSubmit(this.handleNewFormSubmit)}
        >
          <label>Name: </label>
          <Field
            name={`${index + 1}`}
            component={levelNameInput}
          />
          <Button htmlType='submit'>Add</Button>
        </Form>
      </div>
    ));
  }

  renderGroupLevel1Data() {
    return (
      <List
        dataSource={this.props.group_level.level_1_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(1, index, item)}
            className={this.state.selectedGroupLevel1 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel1: index, selectedGroupLevel2: 0, selectedGroupLevel3: 0, selectedGroupLevel4: 0 });
              await this.props.setGroupLevelItem({ ...item, level: 1 });
              await this.props.fetchGroupLevel2Data(item.id)

              if (this.props.group_level.level_2_data.length === 0) {
                return this.props.resetLevelData(3), this.props.resetLevelData(4);
              }

              await this.props.fetchGroupLevel3Data(this.props.group_level.level_2_data[0].id);
              await this.props.fetchGroupLevel4Data(this.props.group_level.level_3_data[0].id);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel2Data() {
    return (
      <List
        dataSource={this.props.group_level.level_2_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(2, index, item)}
            className={this.state.selectedGroupLevel2 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel2: index, selectedGroupLevel3: 0, selectedGroupLevel4: 0 });
              await this.props.setGroupLevelItem({ ...item, level: 2 });
              await this.props.fetchGroupLevel3Data(this.props.group_level.level_2_data[0].id);

              if (this.props.group_level.level_3_data.length === 0) {
                return this.props.resetLevelData(4);
              }

              await this.props.fetchGroupLevel4Data(this.props.group_level.level_3_data[0].id);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel3Data() {
    return (
      <List
        dataSource={this.props.group_level.level_3_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(3, index, item)}
            className={this.state.selectedGroupLevel3 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel3: index, selectedGroupLevel4: 0 });
              await this.props.setGroupLevelItem({ ...item, level: 3 });
              await this.props.fetchGroupLevel4Data(item.id);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel4Data() {
    return (
      <List
        dataSource={this.props.group_level.level_4_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(4, index, item)}
            className={this.state.selectedGroupLevel4 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={() => {
              this.setState({ selectedGroupLevel4: index });
              this.props.setGroupLevelItem({ ...item, level: 4 });
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderActions(level, index) {
    if (this.state[`selectedGroupLevel${level}`] === index) {
      return [
        <Button
          icon='edit'
          onClick={() => this.setState({ modifyModalOpen: true })}
        />,
        < Button
          icon='delete'
          type='danger'
          onClick={() => this.setState({ deleteModalOpen: true })}
        />
      ];
    }

    return null;
  }

  renderModal(type) {
    if (this.props.group_level) {
      const { level, name, id } = this.props.group_level.selected_group_level_item;
      const parentId = `l${level - 1}_id`;
      const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
      const parentData = this.props.group_level[`level_${level - 1}_data`]
        ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item[parentId])
        : [];

      return (
        <Modal
          destroyOnClose
          title={type}
          footer={null}
          visible={this.state[`${type}ModalOpen`]}
          onOk={() => this.setState({ [`${type}ModalOpen`]: false })}
          onCancel={() => this.setState({ [`${type}ModalOpen`]: false })}
        >
          <p>Level: {level}</p>
          <ul style={{ padding: 0, listStylePosition: 'inside' }}>
            Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
          <ul style={{ padding: 0, listStylePosition: 'inside' }}>
            Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
          {type === 'modify' ? (
            <Form onSubmit={this.props.handleSubmit(this.handleFormEdit)}>
              <Form.Item>
                <label>Name: </label>
                <Field
                  name='name'
                  component={levelNameInput}
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type='primary'
                  htmlType='submit'
                  className={styles.ActionButton}
                >
                  Save
                </Button>
                <Button onClick={() => this.setState({ modifyModalOpen: false })}>
                  Cancel
                </Button>
              </Form.Item>
            </Form>
          ) : (
              <>
                <p>Name: {name}</p>
                <Button
                  type='danger'
                  className={styles.ActionButton}
                  onClick={async () => {
                    try {
                      await axios.delete(`/api/group_level?level=${level}`, { headers: { Authorization: `Bearer ${token}` }, data: { id } });
                      await this.fetchGroupLevelData();
                      this.setState({
                        deleteModalOpen: false,
                        selectedGroupLevel1: 0,
                        selectedGroupLevel2: 0,
                        selectedGroupLevel3: 0,
                        selectedGroupLevel4: 0
                      });
                      message.success('Group level item has been deleted successfully!');
                    } catch (err) {
                      console.error(err);
                      message.error('Unexpected error. Group level item cannot be deleted.');
                    }
                  }}
                >
                  Delete
                </Button>
                <Button onClick={() => this.setState({ deleteModalOpen: false })}>Cancel</Button>
              </>
            )}
        </Modal>
      );
    }

    return null;
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.renderGroupLevelCard()}
        {this.renderModal('modify')}
        {this.renderModal('delete')}
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level,
    initialValues: { name: group_level.selected_group_level_item.name }
  };
}

export default connect(mapStateToProps, actions)(reduxForm({ form: 'form', enableReinitialize: true })(GroupSetup));
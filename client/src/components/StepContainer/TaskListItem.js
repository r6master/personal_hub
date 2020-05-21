import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card } from 'antd';
import { addTask, deleteTask, selectTask, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class TaskListItem extends Component {
  render() {
    return (
      <>
        <Card
          size='small'
          onClick={e => {
            e.stopPropagation();
            this.props.selectTask(this.props.taskSequence, this.props.taskIndex);
            this.props.selectToolbar(`list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`);
          }}
        >
          <p>{this.props.taskSequence}. {this.props.title}</p>
        </Card>
        {(this.props.selected_toolbar === `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`
          && (this.props.mode === 'CREATE' || this.props.isModifying))
          && (
            <div className={styles.TaskListToolbar}>
              <Button
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.props.addTask(this.props.stepSequence, this.props.taskSequence)}
              />
              <Button
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={() => this.props.deleteTask(this.props.stepSequence, this.props.taskIndex)}
              />
            </div>
          )}
      </>
    );
  }
}

function mapStateToProps({ selected_toolbar }) {
  return {
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addTask, deleteTask, selectTask, selectToolbar })(TaskListItem);
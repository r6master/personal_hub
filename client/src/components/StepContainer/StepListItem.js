import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Card } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar } from '../../actions';
import TaskListItem from './TaskListItem';
import styles from './StepContainer.module.css';

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);

class StepListItem extends Component {
  render() {
    return (
      <>
        <Card className={styles.FadeIn} onClick={() => {
          this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
          this.props.selectToolbar(`list-step-${this.props.stepSequence}`);
        }}>
          {this.props.job.data.steps.length > 1 && (this.props.mode === 'CREATE' || this.props.isModifying) && <DragHandle />}
          <h3>{this.props.stepSequence}. {this.props.title}</h3>
          {this.props.tasks.map(({ sequence, title }, index) => (
            <TaskListItem
              isModifying={this.props.isModifying}
              key={sequence}
              mode={this.props.mode}
              stepSequence={this.props.stepSequence}
              taskIndex={index}
              taskSequence={sequence}
              title={title}
            />
          ))}
        </Card>
        {(this.props.selected_toolbar === `list-step-${this.props.stepSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying)) && (
          <div className={styles.Toolbar}>
            <Button
              icon='plus'
              shape='circle'
              size='small'
              type='primary'
              onClick={() => {
                this.props.addStep(this.props.stepIndex);
                this.props.selectStep(this.props.stepSequence + 1, this.props.stepIndex + 1);
              }}
            />
            <Button
              icon='minus'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => {
                this.props.deleteStep(this.props.stepIndex);
                this.props.selectStep('', '');
              }}
            />
            <Button
              disabled={this.props.tasks.length > 0}
              icon='cluster'
              shape='circle'
              size='small'
              onClick={() => this.props.addTask(this.props.stepSequence, 0)}
            />
          </div>
        )}
      </>
    );
  }
}

function mapStateToProps({ job, selected_toolbar }) {
  return {
    job,
    selected_toolbar
  };
};

export default compose(
  connect(mapStateToProps, { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar }),
  SortableElement
)(StepListItem);
import React, { useEffect, useState } from 'react';
import AttachableResourceTable from '../AttachableResourceTable';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import ModalBaseFrame from '../Common/Modal/BaseFrame';

function AttachableResourceModal(props) {
    const { isOpen, onClose, onAdd } = props;

    const initResources = {
        model: [],
        video: [],
        image: [],
        audio: [],
        pdf: [],
    };

    const [selectedResources, setSelectedResources] = useState([]);
    const [resources, setResources] = useState(initResources);

    useEffect(() => {
        if (
            resources.model.length > 0 ||
            resources.video.length > 0 ||
            resources.image.length > 0 ||
            resources.audio.length > 0 ||
            resources.pdf.length > 0
        ) {
            setSelectedResources([
                resources.model,
                resources.video,
                resources.image,
                resources.audio,
                resources.pdf,
            ]);
        }
    }, [resources.model, resources.video, resources.image, resources.audio, resources.pdf]);

    const handleRowSelect = (rows, activateTab) => {
        setResources({
            ...resources,
            [activateTab]: rows,
        });
    };

    const handleResourceListModalCancel = () => {
        onClose();
        setSelectedResources([]);
        setResources(initResources);
    };

    const renderAction = (
        <div className="ModalButton">
            <ButtonBaseFrame
                title="Add"
                baseColor="#1890FF"
                onClick={() => onAdd(selectedResources)}
            />
        </div>
    );

    return (
        <ModalBaseFrame
            isOpen={isOpen}
            width={'60%'}
            isClose={true}
            onClick={handleResourceListModalCancel}
            action={renderAction}
            contents={
                <AttachableResourceTable
                    width="80%"
                    onSelect={handleRowSelect}
                    selectedResources={selectedResources}
                />
            }
        />
    );
}

export default AttachableResourceModal;

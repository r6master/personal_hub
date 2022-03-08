import * as React from 'react';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import ExitIcon from '../../../Common/Icon/ExitIcon';
import { Stack, Typography } from '@mui/material';
import ButtonBaseFrame from '../../../Common/Button/BaseFrame';
import * as ColorTypes from '../../../Common/Style/ColorType';
import '../../Style/Spaces.css';

const ExitModal = props => {
    // let master = false;
    const { isOpen, onClose, onExit, onEndSpace, master } = props;

    const renderContents = (
        <Stack alignItems={'center'} marginTop={'.5rem'} gap={'1.4rem'}>
            <div>
                <ExitIcon />
            </div>
            {master ? (
                <>
                    <Stack textAlign={'center'} width={'68%'}>
                        {/* <Typography variant="h5">스페이스를 나가겠습니까?</Typography> */}
                        <span className="H6">스페이스를 나가겠습니까?</span>
                        <span className="Lead">
                            스페이스 종료를 하시면 모든 참여자를 내보내고 스페이스가 종료됩니다.
                            원치 않으신다면 나가기를 눌러주세요
                        </span>
                        {/* <Typography variant="caption">
                            스페이스 종료를 하시면 모든 참여자를 내보내고 스페이스가 종료됩니다.
                            원치 않으신다면 나가기를 눌러주세요
                        </Typography> */}
                    </Stack>
                    <Stack flexDirection={'row'} gap={'1rem'} className="ExitButtons">
                        <ButtonBaseFrame
                            title={'스페이스 종료'}
                            onClick={onEndSpace}
                            baseColor={ColorTypes.RED}
                            width="160px"
                            height="50px"
                            fontSize="14px"
                        />
                        <ButtonBaseFrame
                            title={'나가기'}
                            onClick={onExit}
                            baseColor={ColorTypes.ICON_GRAY}
                            width="160px"
                            height="50px"
                            fontSize="14px"
                        />
                    </Stack>
                </>
            ) : (
                <>
                    <Stack textAlign={'center'}>
                        <Typography variant="h6">스페이스를 나가겠습니까?</Typography>
                        <Typography variant="caption">
                            방을 나가도 다시 들어올 수 있습니다
                        </Typography>
                    </Stack>
                    <div style={{ marginTop: '0.5rem' }}>
                        <ButtonBaseFrame
                            title={'나가기'}
                            onClick={onExit}
                            baseColor={ColorTypes.RED}
                            width="160px"
                            height="50px"
                        />
                    </div>
                </>
            )}
        </Stack>
    );

    return (
        <>
            <BaseFrame
                icon={null}
                title={null}
                contents={renderContents}
                isOpen={isOpen}
                onClick={onClose}
                width="400px"
                height="440px"
                isHeader={false}
            />
        </>
    );
};

export default ExitModal;

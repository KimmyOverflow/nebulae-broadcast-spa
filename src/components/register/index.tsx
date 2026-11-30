import { useEffect, useState } from 'react'
import './style.css'

import '@fontsource/noto-sans/400.css'
import '@fontsource/noto-sans/700.css'
import '@fontsource/noto-sans-sc/400.css'
import '@fontsource/noto-sans-sc/700.css'
import { LinearProgress } from '../../pixely-ui'
import { Silhouette } from './silhouette'
import { RegisterClaiming } from './steps/claiming'
import { AnimatePresence, motion } from 'motion/react'

export type ClaimingData = {
    username: string
    recovery_passphrase: string
    user_id: number,
    registration_token: string
}

export type BindingData = {
    totp_secret: string
}

export type ProvingData = {
    totp_token: string
}

export type ProgressData =
    | { currentStep: 'claiming' }
    | { currentStep: 'binding', claiming: ClaimingData }
    | { currentStep: 'proving', claiming: ClaimingData, binding: BindingData }
    | { currentStep: 'finishing', claiming: ClaimingData, binding: BindingData, proving: ProvingData }

export type ProgressStep = ProgressData['currentStep']

const Register: React.FC = () => {
    useEffect(() => {
        document.title = '账号注册 | NebulaeBroadcast'
    }, [])

    const [progressData, setProgressData] = useState<ProgressData>({ currentStep: 'claiming' })

    let content = null
    switch (progressData.currentStep) {
        case 'claiming':
            content =
                <RegisterClaiming
                    progressData={progressData}
                    onFinish={data => setProgressData({ currentStep: 'binding', claiming: data })}
                />
            break
        case 'binding':
        case 'proving':
        case 'finishing':
        default:
            content = <></>
    }

    return (
        <div className='register-panel'>
            <div className='register-panel__side-image'>
                <Silhouette />
            </div>
            <div className='register-panel__main'>
                <LinearProgress color='white' length='100%' value={25} label="25" labelPosition='bottom'><div style={{ height: '100px', width: '100px' }} /></LinearProgress>
                <div className='register-panel__main__content-container'>
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={progressData.currentStep}
                            className='register-panel__main__content'
                            initial={{ opacity: 0, x: 18 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -18 }}
                            transition={{ duration: .5, ease: [.05, .7, .1, 1] }}
                        >
                            {content}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <a href='/'>
                    <svg width='12' height='12' viewBox='0 0 12 12' fill='currentColor' aria-hidden='true'>
                        <path d='M3 6 9 1v10z' />
                    </svg>
                    返回首页
                </a>
            </div>
            <div className='register-panel__skeleton-mask' />
        </div>
    )
}

export default Register

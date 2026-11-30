import './claiming.css'

import { useRef, useState, type SubmitEventHandler } from "react"
import { TextField, Button } from "../../../pixely-ui"
import { PassphraseStrengthIndicator } from "../passphrase-strength-indicator"
import { ZxcvbnFactory } from "@zxcvbn-ts/core"
import * as zxcvbnCommonPackage from '@zxcvbn-ts/language-common'
import * as zxcvbnZhPackagr from '@zxcvbn-ts/language-zh'
import { BASE_URL } from "../../../consts"
import type { ClaimingData, ProgressData } from '..'

type RegisterResult = {
    status: 'success',
    user_id: number,
    registration_token: string 
} | {
    status: 'username_occupied'
    text: string
}

async function register(register: {
    username: string,
    recovery_passphrase: string
}): Promise<RegisterResult> {
    const resp = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        body: JSON.stringify(register)
    })
    switch (resp.status) {
        case 200:
            return {
                status: 'success',
                ...(await resp.json() as { user_id: number, registration_token: string })
            }
        case 409:
            // 用户名被占用
            return {
                status: 'username_occupied',
                text: (await resp.json() as { error: string }).error
            }
        default:
            throw new Error(resp.statusText)
    }
}

export const RegisterClaiming: React.FC<{
    progressData: ProgressData
    onFinish: (data: ClaimingData) => void
}> = ({
    onFinish
}) => {
    const zxcvbnRef = useRef<ZxcvbnFactory>(
        new ZxcvbnFactory({
            translations: zxcvbnZhPackagr.translations,
            graphs: zxcvbnCommonPackage.adjacencyGraphs,
            dictionary: {
                ...zxcvbnCommonPackage.dictionary,
                ...zxcvbnZhPackagr.dictionary,
            }
        })
    )
    const [message, setMessage] = useState<{ text: string | null, nonce: number }>({ text: null, nonce: 0 })

    const [zxcvbnResult, setZxcvbnResult] = useState(zxcvbnRef.current.check(''))
    const [isSuggestionsShow, setIsSuggestionsShow] = useState(false)

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = (ev) => {
        ev.preventDefault()
        const data = new FormData(ev.currentTarget)
        const username = String(data.get('username') ?? '')
        const recoveryPassphrase = String(data.get('recovery-passphrase') ?? '')
        const confirmRecoveryPassphrase = String(data.get('confirm-recovery-passphrase') ?? '')

        const zxcvbnResult = zxcvbnRef.current.check(recoveryPassphrase)
        if (zxcvbnResult.score <= 3) {
            setMessage(prev => ({ text: '恢复口令强度太弱。请依照提示修改您的口令', nonce: prev.nonce + 1 }))
            return
        }
        
        if (recoveryPassphrase !== confirmRecoveryPassphrase) {
            setMessage(prev => ({ text: '两次输入的恢复口令不一致', nonce: prev.nonce + 1 }))
            return
        }

        register({ username, recovery_passphrase: recoveryPassphrase })
            .then(result => {
                switch (result.status) {
                    case 'success':
                        onFinish({
                            username,
                            recovery_passphrase: recoveryPassphrase,
                            user_id: result.user_id,
                            registration_token: result.registration_token
                        })
                        break
                    case 'username_occupied':
                        setMessage(prev => ({ text: '用户名已被占用', nonce: prev.nonce + 1 }))
                        break
                    default:
                        setMessage(prev => ({ text: '结果异常', nonce: prev.nonce + 1 }))
                        break
                }
            })
            .catch(err => setMessage(prev => ({ text: `请求发生错误：${(err as Error).message}`, nonce: prev.nonce + 1 })))
    }

    return (
        <form
            onSubmit={handleSubmit}
            className='register-claiming'
        >
            <div className='register-claiming__title'>
                <h2>NebulaeBroadcast</h2>
                <h1>喜欢您来</h1>
            </div>
            <div className='register-claiming__fields'>
                <TextField
                    name='username'
                    rippleColor='rgba(255, 255, 255, .08)'
                    placeholder='用户名'
                    required
                />
                <p>用户名是您在该网站唯一的身份标识。<br />该名称不可与他人重复。</p>
                <TextField
                    name='recovery-passphrase'
                    rippleColor='rgba(255, 255, 255, .08)'
                    placeholder='恢复口令'
                    type='password'
                    // FIXME: endSlot 插入 PassphraseStrengthIndicator 会导致 TextField 的 ripple 入场动画消失。WHY???
                    endSlot={(
                        <PassphraseStrengthIndicator
                            zxcvbnResult={zxcvbnResult}
                            showSuggestions={isSuggestionsShow}
                            onMouseDown={_ => setIsSuggestionsShow(prev => !prev)}
                        />
                    )}
                    // TODO:
                    // zxcvbn 的检查是同步的，且每次 onChange 都会执行一遍。
                    // 这会导致 UI 阻塞，多余的计算还会缩短电池续航时间。
                    // 写一个 handler 消抖：将调用转为异步，第一次永远执行，随后进入冷却，每次调用都重置冷却，冷却结束后执行最后的调用。
                    onChange={value => setZxcvbnResult(zxcvbnRef.current.check(value))}
                    onFocus={() => setIsSuggestionsShow(true)}
                    onBlur={() => setIsSuggestionsShow(false)}
                    required
                />
                <TextField 
                    name='confirm-recovery-passphrase'
                    rippleColor='rgba(255, 255, 255, .08)'
                    placeholder='确认恢复口令'
                    type='password'
                    required
                />
                <p>恢复口令用于恢复您账号的访问权限。<br />建议使用与其他网站不同的口令，并妥善保管。</p>
            </div>
            <div className='register-claiming__submit'>
                <Button
                    type='submit'
                    text='下一步'
                    color='white'
                    ripple={{ rippleColor: 'rgba(0, 0, 0, .5)' }}
                />
                { message.text !== null ? <span key={message.nonce}>{message.text}</span> : null }
            </div>
        </form>
    )
}

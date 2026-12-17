import { useState } from 'react'
import { App as AntApp, Button, Checkbox, Form, Input, InputNumber, Radio, Select, Slider, Steps, type FormRule } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, FileDoneOutlined } from '@ant-design/icons'
import SignaturePad from './SignaturePad'
import { PURPOSES, fmtNumber, rules, wordCount, type Application } from './bureau'
import { sfx } from './sfx'

type Key = keyof Application

const SECTIONS: { title: string; sub: string; fields: Key[]; note: string }[] = [
  { title: 'Section A', sub: 'The Applicant', fields: ['name', 'previousName', 'dob', 'favouriteNumber', 'heightStaples'], note: 'Write clearly. Then more clearly.' },
  { title: 'Section B', sub: 'Purpose of Visit', fields: ['purpose', 'explanation', 'completing', 'readInstructions'], note: 'Purposes must be purposeful.' },
  { title: 'Section C', sub: 'Declarations', fields: ['ink', 'confidence', 'signature', 'declaration'], note: 'Declare nothing you cannot declare.' },
]

function check<T>(fn: (value: T, all: Partial<Application>) => string | null, form: ReturnType<typeof Form.useForm<Application>>[0]): FormRule {
  return {
    validator: (_rule, value: T) => {
      const err = fn(value, form.getFieldsValue(true) as Partial<Application>)
      return err ? Promise.reject(new Error(err)) : Promise.resolve()
    },
  }
}

const Num = ({ n }: { n: number }) => <span className="fb-field-num">{n}.</span>

export default function FormSteps({ queueNumber, initial, onSubmit }: { queueNumber: number; initial?: Partial<Application>; onSubmit: (app: Application, returns: number) => void }) {
  const { message } = AntApp.useApp()
  const [form] = Form.useForm<Application>()
  const [step, setStep] = useState(0)
  const [returned, setReturned] = useState(0)
  const explanation = Form.useWatch('explanation', form)
  const ink = Form.useWatch('ink', form)
  const words = wordCount(explanation)

  const next = async () => {
    try {
      await form.validateFields(SECTIONS[step].fields)
      sfx.clack()
      if (step < SECTIONS.length - 1) {
        setStep(step + 1)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        onSubmit(form.getFieldsValue(true) as Application, returned)
      }
    } catch {
      sfx.buzz()
      setReturned((r) => r + 1)
      message.warning(`${SECTIONS[step].title} has been returned to you with notes in red pencil.`)
    }
  }

  const back = () => {
    sfx.clack()
    setStep(step - 1)
  }

  const c = <T,>(fn: (value: T, all: Partial<Application>) => string | null) => [check(fn, form)]

  return (
    <div className="fb-form-wrap">
      <Steps
        className="fb-steps"
        current={step}
        size="small"
        items={SECTIONS.map((s) => ({ title: s.title, content: s.sub }))}
      />
      <div className="fb-paper fb-form-paper">
        <div className="fb-punch" aria-hidden><i /><i /><i /></div>
        <div className="fb-doc-head">
          <div>
            <div className="fb-doc-title">FORM 27-B</div>
            <div className="fb-doc-sub">APPLICATION FOR PERMISSION TO APPLY FOR A STAMP</div>
          </div>
          <div className="fb-doc-meta">
            <div>PAGE {step + 1} OF 3 (OF 3)</div>
            <div>APPLICANT NO. {fmtNumber(queueNumber)}</div>
            <div>TO BE COMPLETED IN TRIPLICATE</div>
          </div>
        </div>
        <div className="fb-section-bar">
          {SECTIONS[step].title.toUpperCase()}: {SECTIONS[step].sub.toUpperCase()}
          <span className="fb-margin-note">{SECTIONS[step].note}</span>
        </div>

        <Form form={form} layout="vertical" initialValues={{ confidence: 50, ...initial }} requiredMark={false} className="fb-form" scrollToFirstError>
          {step === 0 && (
            <>
              <Form.Item
                name="name"
                label={<><Num n={1} />Full name (BLOCK CAPITALS)</>}
                rules={c(rules.name)}
                extra={
                  <span>
                    Block capitals look like THIS.{' '}
                    <button type="button" className="fb-linkish" onClick={() => form.setFieldValue('name', String(form.getFieldValue('name') ?? '').toUpperCase())}>
                      Make it a block
                    </button>
                  </span>
                }
              >
                <Input placeholder="E.G. ADA QUILLFEATHER" autoComplete="off" />
              </Form.Item>
              <Form.Item name="previousName" dependencies={['name']} label={<><Num n={2} />Previous name</>} rules={c(rules.previousName)} extra="If you have never had another name, write the name you would have had.">
                <Input placeholder="E.G. ADA QUILLFEATHER-BEFORE" autoComplete="off" />
              </Form.Item>
              <div className="fb-row-2">
                <Form.Item name="dob" label={<><Num n={3} />Date of birth</>} rules={c(rules.dob)} extra="DD/MM/YYYY. In the past, please.">
                  <Input placeholder="DD/MM/YYYY" inputMode="numeric" autoComplete="off" />
                </Form.Item>
                <Form.Item name="favouriteNumber" label={<><Num n={4} />Favourite number</>} rules={c(rules.favouriteNumber)} extra="Between 1 and 10. Seven is taken.">
                  <InputNumber style={{ width: '100%' }} placeholder="?" />
                </Form.Item>
              </div>
              <Form.Item name="heightStaples" label={<><Num n={5} />Height (in staples)</>} rules={c(rules.heightStaples)} extra="One staple is about 1.2 cm, give or take a staple. A typical applicant is around 140.">
                <InputNumber style={{ width: '100%' }} placeholder="e.g. 140" suffix="staples" />
              </Form.Item>
            </>
          )}

          {step === 1 && (
            <>
              <Form.Item name="purpose" label={<><Num n={6} />Reason for visit</>} rules={c(rules.purpose)}>
                <Select placeholder="Select a reason. Choose carefully. Or don't." options={PURPOSES} />
              </Form.Item>
              <Form.Item
                name="explanation"
                label={<><Num n={7} />Explain your reason in no fewer than 12 and no more than 15 words</>}
                rules={c(rules.explanation)}
                extra={<span className={`fb-wordcount${words >= 12 && words <= 15 ? ' is-ok' : ''}`}>Words used: {words} / between 12 and 15</span>}
              >
                <Input.TextArea rows={3} placeholder="I would like permission to apply for a stamp because a sign told me to." />
              </Form.Item>
              <Form.Item name="completing" label={<><Num n={8} />Are you completing this form?</>} rules={c(rules.completing)}>
                <Radio.Group
                  options={[
                    { value: 'yes', label: 'Yes' },
                    { value: 'no', label: 'No' },
                    { value: 'protest', label: 'Under protest' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="readInstructions" valuePropName="checked" rules={c(rules.readInstructions)}>
                <Checkbox>
                  <Num n={9} />I confirm that I have read the instructions that I have not been given.
                </Checkbox>
              </Form.Item>
            </>
          )}

          {step === 2 && (
            <>
              <Form.Item name="ink" label={<><Num n={10} />Ink used to complete this form</>} rules={c(rules.ink)}>
                <Radio.Group
                  options={[
                    { value: 'black', label: 'Black' },
                    { value: 'blue', label: 'Blue' },
                    { value: 'invisible', label: 'Invisible' },
                    { value: 'other-black', label: 'Other black' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="confidence" label={<><Num n={11} />How confident are you in everything above?</>} rules={c(rules.confidence)} extra="Applicants should be confident, but not so confident that it shows.">
                <Slider marks={{ 0: 'Not', 50: 'Fairly', 100: 'Very' }} tooltip={{ formatter: (v) => `${v}%` }} />
              </Form.Item>
              <Form.Item name="signature" label={<><Num n={12} />Signature of applicant</>} rules={c(rules.signature)}>
                <SignaturePad ink={ink === 'blue' ? '#1e3a8a' : '#1f2937'} />
              </Form.Item>
              <Form.Item name="declaration" valuePropName="checked" rules={c(rules.declaration)}>
                <Checkbox>
                  <Num n={13} />I declare that I have declared everything I have declared on this form, and nothing I have not.
                </Checkbox>
              </Form.Item>
            </>
          )}
        </Form>

        <div className="fb-office-use">
          <div className="fb-office-box">FOR OFFICE USE ONLY</div>
          <div className="fb-office-box">DO NOT WRITE IN THIS BOX</div>
          <div className="fb-office-box">OR THIS ONE</div>
        </div>

        <div className="fb-form-nav">
          {step > 0 ? (
            <Button icon={<ArrowLeftOutlined />} onClick={back}>Previous page</Button>
          ) : (
            <span className="fb-small">Times this page was returned: {returned}</span>
          )}
          <Button type="primary" size="large" onClick={next} icon={step === SECTIONS.length - 1 ? <FileDoneOutlined /> : <ArrowRightOutlined />} iconPlacement="end">
            {step === SECTIONS.length - 1 ? 'Make three copies' : 'Next page'}
          </Button>
        </div>
      </div>
    </div>
  )
}

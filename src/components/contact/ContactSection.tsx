import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import styles from './ContactSection.module.scss';
import memberImg from '../../assets/contact/img_member.png';
import materialsImg from '../../assets/contact/img_materials.png';
import bgMaterials from '../../assets/contact/bg_materials.png';

// Zod Schema
const schema = z.object({
  lastName: z.string().min(1, { message: 'この必須項目を入力してください。' }),
  firstName: z.string().min(1, { message: 'この必須項目を入力してください。' }),
  company: z.string().min(1, { message: 'この必須項目を入力してください。' }),
  email: z.string().min(1, { message: 'この必須項目を入力してください。' }).email({ message: '正しいメールアドレス形式で入力してください。' }),
  phone: z.string().min(1, { message: 'この必須項目を入力してください。' }).regex(/^[0-9-]*$/, { message: '半角数字とハイフンのみ使用可能です。' }),
  purpose: z.string().min(1, { message: 'この必須項目を入力してください。' }),
  content: z.string().optional(),
  privacy: z.boolean().refine((val) => val === true, { message: 'この必須項目を入力してください。' }),
});

type FormData = z.infer<typeof schema>;

const encode = (data: { [key: string]: any }) => {
  return Object.keys(data)
    .map((key) => encodeURIComponent(key) + '=' + encodeURIComponent(data[key]))
    .join('&');
};

interface ContactSectionProps {
  children?: React.ReactNode;
}

export default function ContactSection({ children }: ContactSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // URLパラメータから目的を取得
  const getPurposeFromUrl = () => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const purposeParam = params.get('purpose');
    
    // URLパラメータに基づいて目的の値を設定
    if (purposeParam === 'material') {
      return '資料を見て検討したい';
    } else if (purposeParam === 'consultation') {
      return 'まずは話を聞いてほしい（無料ヒアリング）';
    }
    return '';
  };

  const initialPurpose = typeof window !== 'undefined' ? getPurposeFromUrl() : '';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      content: '',
      privacy: false,
      purpose: initialPurpose,
    },
  });

  // URLパラメータから目的を設定（クライアント側でのみ実行）
  useEffect(() => {
    const purpose = getPurposeFromUrl();
    if (purpose) {
      setValue('purpose', purpose, { shouldValidate: false });
    }
  }, [setValue]);

  // 入力値をリアルタイムで監視して件名を生成
  const lastName = watch('lastName') || '';
  const firstName = watch('firstName') || '';
  const subject = `【お問い合わせ】${lastName} ${firstName} 様より`;

  // エラーが発生したときにスクロール
  useEffect(() => {
    const hasErrors = Object.keys(errors).length > 0 || submitError;
    if (hasErrors) {
      // 少し遅延させてエラーメッセージが表示された後にスクロール
      setTimeout(() => {
        const lenis = (window as any).lenis;
        const target = errorRef.current || sectionRef.current;
        if (target && lenis) {
          // LenisのAPIを使用してスクロール
          lenis.scrollTo(target, {
            offset: -20, // 少し上に余白を持たせる
            duration: 1.2,
          });
        }
      }, 100);
    }
  }, [errors, submitError]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode({
          'form-name': 'contact',
          'subject': subject,
          ...data,
        }),
      });

      if (!response.ok) {
        throw new Error('Form submission failed');
      }

      setIsComplete(true);
      // 完了時はセクションの先頭にスクロール
      setTimeout(() => {
        const lenis = (window as any).lenis;
        if (sectionRef.current && lenis) {
          // LenisのAPIを使用してスクロール
          lenis.scrollTo(sectionRef.current, {
            offset: 0,
            duration: 1.2,
          });
        }
      }, 100);
    } catch (error) {
      console.error(error);
      setSubmitError('送信中にエラーが発生しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onError = () => {
    // useEffectで処理されるため、ここでは何もしない
  };

  if (isComplete) {
    return (
      <section id="contact-section" ref={sectionRef} className={styles.contactSection}>
        <div className={styles.completedWrapper}>
          <div className={styles.completedContent}>
            <h3 className={styles.completedTitle}>
              お問い合わせいただき
              <br className={styles.uSpOnly}/>
              誠にありがとうございます。
            </h3>
            <p className={styles.completedText}>
              2〜3営業日以内に、担当者よりメールでご連絡いたします。しばらくお待ちください。
            </p>
          </div>

          <div className={styles.downloadSection}>
            <div className={styles.materialsWrapper}>
              <div className={styles.materialsBg}>
                <img src={bgMaterials.src} alt="" width={980} height={696} />
              </div>
              <div className={styles.materialsContent}>
                <div className={styles.materialsImage}>
                  <img src={materialsImg.src} alt="会社紹介資料" width={515} height={342} />
                </div>
                <p className={styles.materialsText}>
                  ご案内に先立ち、サービス内容をまとめた資料を<br className={styles.uPcOnly}/>
                  ご確認いただけます。<br className={styles.uSpOnly}/>ぜひご覧ください。
                </p>
                <a
                  href="/pdf/cococo_会社紹介資料_202510.pdf"
                  className={`${styles.downloadButton} btn btn-secondary`}
                  download="cococo_会社紹介資料_202510.pdf"
                >
                  <span className="btn__label">ダウンロード</span>
                </a>
              </div>
            </div>
          </div>

          <a href="/" className={styles.backButton}>
            TOPへ戻る
          </a>
        </div>
      </section>
    );
  }

  return (
    <section id="contact-section" ref={sectionRef} className={styles.contactSection}>
      <div className={styles.container}>
        {/* Left Column */}
        <div className={styles.infoColumn}>
          {children}

          <div className={styles.description}>
            <div className={styles.note}>
              <span>※</span>
              <p><span style={{ color: 'var(--cococo-pink)' }}>*</span> が付いている項目は必須です</p>
            </div>
            <div className={styles.note}>
              <span>※</span>
              <p>平日10時〜19時はお電話でのお問い合わせも承っています。<br/>03-6161-1637</p>
            </div>
          </div>

          <div className={styles.supportInfo}>
             <p className={styles.supportTitle}>専門性を掛け合わせたチームで、<br/>成果まで伴走します。</p>
             <div className={styles.supportImages}>
               <img src={memberImg.src} alt="専門性を掛け合わせたチーム" className={styles.supportImage} width={800} height={276} />
             </div>
          </div>
        </div>

        {/* Right Column */}
        <div className={styles.formColumn}>
          <form 
            onSubmit={handleSubmit(onSubmit, onError)} 
            className={styles.form}
            name="contact" 
            method="POST" 
            data-netlify="true"
            data-netlify-honeypot="bot-field"
            noValidate
          >
            <input type="hidden" name="subject" value={subject} />
            {/* Hidden Input for Netlify Forms */}
            <input type="hidden" name="form-name" value="contact" />
            {/* Honey Pot Field for Spam Protection */}
            <p style={{ display: 'none' }}>
              <label>
                Don’t fill this out if you’re human: <input name="bot-field" />
              </label>
            </p>

            {/* Global Error Message */}
            {(Object.keys(errors).length > 0 || submitError) && (
              <div ref={errorRef} className={styles.globalError}>
                {submitError || '全ての必須項目を入力してください。'}
              </div>
            )}

            {/* Name Fields */}
            <div className={styles.row}>
              <div className={`${styles.formGroup} ${errors.lastName ? styles.error : ''}`}>
                <label className={styles.label}>
                  姓<span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    {...register('lastName')}
                    placeholder="田中"
                    className={styles.input}
                  />
                </div>
                {errors.lastName && <p className={styles.errorMessage}>{errors.lastName.message}</p>}
              </div>

              <div className={`${styles.formGroup} ${errors.firstName ? styles.error : ''}`}>
                <label className={styles.label}>
                  名<span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    {...register('firstName')}
                    placeholder="太郎"
                    className={styles.input}
                  />
                </div>
                {errors.firstName && <p className={styles.errorMessage}>{errors.firstName.message}</p>}
              </div>
            </div>

            {/* Company */}
            <div className={`${styles.formGroup} ${errors.company ? styles.error : ''}`}>
              <div className={styles.label}>
                会社名<span className={styles.required}>*</span>
                <p className={styles.labelNote}>※個人の 方は「個人」と ご入力ください</p>
              </div>
              <div className={styles.inputWrapper}>
                <input
                  type="text"
                  {...register('company')}
                  placeholder="株式会社cococo"
                  className={styles.input}
                />
              </div>
              {errors.company && <p className={styles.errorMessage}>{errors.company.message}</p>}
            </div>

            {/* Email */}
            <div className={`${styles.formGroup} ${errors.email ? styles.error : ''}`}>
              <label className={styles.label}>
                Eメール<span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="tanaka@cococo.inc"
                  className={styles.input}
                />
              </div>
              {errors.email && <p className={styles.errorMessage}>{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className={`${styles.formGroup} ${errors.phone ? styles.error : ''}`}>
              <label className={styles.label}>
                電話番号<span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="09012345678"
                  className={styles.input}
                />
              </div>
              {errors.phone && <p className={styles.errorMessage}>{errors.phone.message}</p>}
            </div>

            {/* Purpose */}
            <div className={`${styles.formGroup} ${errors.purpose ? styles.error : ''}`}>
              <label className={styles.label}>
                お問い合わせの目的<span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWrapper}>
                <select {...register('purpose')} className={styles.input}>
                  <option value="" disabled>選択してください</option>
                  <option value="まずは話を聞いてほしい（無料ヒアリング）">まずは話を聞いてほしい（無料ヒアリング）</option>
                  <option value="見積りや提案を相談したい">見積りや提案を相談したい</option>
                  <option value="資料を見て検討したい">資料を見て検討したい</option>
                  <option value="協業や取材を相談したい">協業や取材を相談したい</option>
                  <option value="その他">その他</option>
                </select>
              </div>
              {errors.purpose && <p className={styles.errorMessage}>{errors.purpose.message}</p>}
            </div>

            {/* Content (Optional) */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                相談したい内容（任意）
              </label>
              <div className={styles.textareaWrapper}>
                <textarea
                  {...register('content')}
                  className={styles.textarea}
                  placeholder=""
                />
              </div>
            </div>

            {/* Privacy Policy */}
            <div className={`${styles.formGroup} ${styles.privacyFormGroup} ${errors.privacy ? styles.error : ''}`}>
              <div className={`${styles.checkboxGroup} ${errors.privacy ? styles.error : ''}`}>
                <input
                  type="checkbox"
                  id="privacy"
                  {...register('privacy')}
                />
                <label htmlFor="privacy" className={styles.checkboxLabel}>
                  <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">個人情報保護方針</a>
                  に同意します。<span className={styles.required}>*</span>
                </label>
              </div>
              {errors.privacy && <p className={styles.errorMessage}>{errors.privacy.message}</p>}
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className={`${styles.submitButton} btn btn-primary`}
              disabled={isSubmitting}
            >
              <span className="btn__label">{isSubmitting ? '送信中...' : '送信'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}


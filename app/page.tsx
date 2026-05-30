"use client";

import type { CSSProperties, ChangeEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileDown,
  Globe2,
  ImagePlus,
  LayoutPanelTop,
  PanelRightOpen,
  Plus,
  Save,
  Trash2
} from "lucide-react";

type SectionKind = "hero" | "intro" | "doctors" | "services" | "contact";
type PublishState = "draft" | "review" | "published";

type SiteSection = {
  id: string;
  kind: SectionKind;
  label: string;
  headline: string;
  body: string;
  imageUrl: string;
  visible: boolean;
};

type HomepageDraft = {
  clinicName: string;
  brandTone: string;
  brandColor: string;
  accentColor: string;
  publishState: PublishState;
  updatedAt: string;
  sections: SiteSection[];
};

const STORAGE_KEY = "photoclinic-homepage-builder";

const sectionNames: Record<SectionKind, string> = {
  hero: "첫 화면",
  intro: "병원 소개",
  doctors: "의료진",
  services: "진료 항목",
  contact: "예약 문의"
};

const starterDraft: HomepageDraft = {
  clinicName: "온유성형외과",
  brandTone: "차분하고 전문적인 병원 브랜딩",
  brandColor: "#155855",
  accentColor: "#EB754C",
  publishState: "draft",
  updatedAt: "",
  sections: [
    {
      id: "hero",
      kind: "hero",
      label: "첫 화면",
      headline: "환자의 첫인상까지 설계하는 병원 홈페이지",
      body: "상담, 진료 철학, 의료진, 시술 정보를 한눈에 이해할 수 있도록 정리합니다.",
      imageUrl:
        "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1400&q=85&auto=format&fit=crop",
      visible: true
    },
    {
      id: "intro",
      kind: "intro",
      label: "병원 소개",
      headline: "진료의 기준을 콘텐츠로 전달합니다",
      body: "병원의 강점과 진료 경험을 환자 언어로 바꾸고, 사진과 문장으로 신뢰를 만듭니다.",
      imageUrl: "",
      visible: true
    },
    {
      id: "doctors",
      kind: "doctors",
      label: "의료진",
      headline: "대표원장 소개",
      body: "전문 분야, 진료 철학, 주요 이력을 정리해 의료진의 신뢰도를 높입니다.",
      imageUrl:
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=900&q=85&auto=format&fit=crop",
      visible: true
    },
    {
      id: "services",
      kind: "services",
      label: "진료 항목",
      headline: "대표 진료와 시술 안내",
      body: "눈성형, 안티에이징, 피부관리 등 주요 서비스를 카드형 콘텐츠로 구성합니다.",
      imageUrl: "",
      visible: true
    },
    {
      id: "contact",
      kind: "contact",
      label: "예약 문의",
      headline: "상담 예약",
      body: "카카오 상담, 전화, 네이버 예약 등 고객이 바로 행동할 수 있는 연결 지점을 배치합니다.",
      imageUrl: "",
      visible: true
    }
  ]
};

function getSavedDraft(): HomepageDraft {
  if (typeof window === "undefined") return starterDraft;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? { ...starterDraft, ...JSON.parse(saved) } : starterDraft;
  } catch {
    return starterDraft;
  }
}

function makeSection(kind: SectionKind): SiteSection {
  return {
    id: `${kind}-${Date.now()}`,
    kind,
    label: sectionNames[kind],
    headline: "새 섹션 제목",
    body: "고객이 직접 수정할 수 있는 홈페이지 문구입니다.",
    imageUrl: "",
    visible: true
  };
}

export default function HomepageBuilder() {
  const [draft, setDraft] = useState<HomepageDraft>(starterDraft);
  const [activeId, setActiveId] = useState(starterDraft.sections[0].id);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const savedDraft = getSavedDraft();
    setDraft(savedDraft);
    setActiveId(savedDraft.sections[0]?.id || "");
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() })
    );
  }, [draft, isReady]);

  const activeSection = useMemo(
    () => draft.sections.find((section) => section.id === activeId) || draft.sections[0],
    [activeId, draft.sections]
  );

  const visibleSections = draft.sections.filter((section) => section.visible);

  const updateDraft = (patch: Partial<HomepageDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const updateSection = (id: string, patch: Partial<SiteSection>) => {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === id ? { ...section, ...patch } : section
      )
    }));
  };

  const addSection = (kind: SectionKind) => {
    const nextSection = makeSection(kind);
    setDraft((current) => ({
      ...current,
      sections: [...current.sections, nextSection]
    }));
    setActiveId(nextSection.id);
  };

  const removeSection = (id: string) => {
    setDraft((current) => {
      const sections = current.sections.filter((section) => section.id !== id);
      setActiveId(sections[0]?.id || "");
      return { ...current, sections };
    });
  };

  const exportDraft = () => {
    const payload = JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${draft.clinicName || "homepage"}-draft.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const importDraft = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result || "{}")) as HomepageDraft;
        if (!Array.isArray(imported.sections)) {
          window.alert("홈페이지 편집 파일이 아닙니다.");
          return;
        }

        setDraft({ ...starterDraft, ...imported });
        setActiveId(imported.sections[0]?.id || "");
      } catch {
        window.alert("파일을 읽을 수 없습니다.");
      }
    };
    reader.readAsText(file);
  };

  if (!isReady) {
    return <main className="builder-shell" />;
  }

  return (
    <main className="builder-shell">
      <header className="builder-topbar">
        <div className="builder-title">
          <Globe2 size={22} />
          <div>
            <strong>홈페이지 제작</strong>
            <span>고객 편집용 웹 빌더</span>
          </div>
        </div>

        <div className="builder-actions">
          <label className="file-button">
            <PanelRightOpen size={17} />
            불러오기
            <input type="file" accept="application/json,.json" onChange={importDraft} />
          </label>
          <button type="button" onClick={exportDraft}>
            <FileDown size={17} />
            내보내기
          </button>
        </div>
      </header>

      <section className="builder-grid">
        <aside className="panel section-panel">
          <div className="panel-title">
            <LayoutPanelTop size={18} />
            <h2>페이지 구성</h2>
          </div>

          <div className="section-list">
            {draft.sections.map((section) => (
              <button
                key={section.id}
                className={section.id === activeId ? "active" : ""}
                type="button"
                onClick={() => setActiveId(section.id)}
              >
                <span>{section.label}</span>
                <small>{section.visible ? "노출" : "숨김"}</small>
              </button>
            ))}
          </div>

          <div className="add-section-grid">
            {(Object.keys(sectionNames) as SectionKind[]).map((kind) => (
              <button key={kind} type="button" onClick={() => addSection(kind)}>
                <Plus size={15} />
                {sectionNames[kind]}
              </button>
            ))}
          </div>
        </aside>

        <section className="editor-column">
          <div className="panel">
            <div className="panel-title">
              <Save size={18} />
              <h2>기본 정보</h2>
            </div>

            <div className="field-grid">
              <label>
                <span>병원명</span>
                <input
                  value={draft.clinicName}
                  onChange={(event) => updateDraft({ clinicName: event.target.value })}
                />
              </label>
              <label>
                <span>브랜드 톤</span>
                <input
                  value={draft.brandTone}
                  onChange={(event) => updateDraft({ brandTone: event.target.value })}
                />
              </label>
              <label>
                <span>메인 컬러</span>
                <input
                  type="color"
                  value={draft.brandColor}
                  onChange={(event) => updateDraft({ brandColor: event.target.value })}
                />
              </label>
              <label>
                <span>강조 컬러</span>
                <input
                  type="color"
                  value={draft.accentColor}
                  onChange={(event) => updateDraft({ accentColor: event.target.value })}
                />
              </label>
            </div>
          </div>

          {activeSection ? (
            <div className="panel">
              <div className="panel-title split">
                <div>
                  <ImagePlus size={18} />
                  <h2>{activeSection.label} 편집</h2>
                </div>
                <button
                  className="delete-button"
                  type="button"
                  disabled={draft.sections.length <= 1}
                  onClick={() => removeSection(activeSection.id)}
                >
                  <Trash2 size={16} />
                  삭제
                </button>
              </div>

              <div className="field-grid">
                <label>
                  <span>섹션 이름</span>
                  <input
                    value={activeSection.label}
                    onChange={(event) => updateSection(activeSection.id, { label: event.target.value })}
                  />
                </label>
                <label>
                  <span>노출 상태</span>
                  <select
                    value={activeSection.visible ? "visible" : "hidden"}
                    onChange={(event) =>
                      updateSection(activeSection.id, { visible: event.target.value === "visible" })
                    }
                  >
                    <option value="visible">홈페이지에 노출</option>
                    <option value="hidden">임시 숨김</option>
                  </select>
                </label>
              </div>

              <label>
                <span>제목</span>
                <input
                  value={activeSection.headline}
                  onChange={(event) => updateSection(activeSection.id, { headline: event.target.value })}
                />
              </label>

              <label>
                <span>본문</span>
                <textarea
                  value={activeSection.body}
                  onChange={(event) => updateSection(activeSection.id, { body: event.target.value })}
                />
              </label>

              <label>
                <span>이미지 주소</span>
                <input
                  value={activeSection.imageUrl}
                  placeholder="https://..."
                  onChange={(event) => updateSection(activeSection.id, { imageUrl: event.target.value })}
                />
              </label>
            </div>
          ) : null}
        </section>

        <aside className="preview-column">
          <div className="panel status-panel">
            <div>
              <span>현재 상태</span>
              <strong>
                {draft.publishState === "published"
                  ? "게시 완료"
                  : draft.publishState === "review"
                    ? "검수 요청"
                    : "작성 중"}
              </strong>
            </div>
            <select
              value={draft.publishState}
              onChange={(event) => updateDraft({ publishState: event.target.value as PublishState })}
            >
              <option value="draft">작성 중</option>
              <option value="review">검수 요청</option>
              <option value="published">게시 완료</option>
            </select>
          </div>

          <div
            className="site-preview"
            style={{ "--brand": draft.brandColor, "--accent": draft.accentColor } as CSSProperties}
          >
            <div className="browser-bar">
              <Eye size={16} />
              <span>{draft.clinicName || "clinic"}.co.kr</span>
            </div>

            <div className="preview-page">
              <nav>
                <strong>{draft.clinicName}</strong>
                <span>예약 문의</span>
              </nav>

              {visibleSections.map((section, index) => (
                <article key={section.id} className={index === 0 ? "preview-section hero" : "preview-section"}>
                  {section.imageUrl ? <img src={section.imageUrl} alt="" /> : null}
                  <div>
                    <small>{section.label}</small>
                    <h3>{section.headline}</h3>
                    <p>{section.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="save-note">
            <CheckCircle2 size={18} />
            <span>수정 내용은 이 브라우저에 자동 저장됩니다.</span>
          </div>
        </aside>
      </section>
    </main>
  );
}

// Editorial pilot. Tags indicate documented design features, not performance ratings.
export const perspectives = [
  {
    "id": "nature",
    "en": "Nature",
    "ja": "自然",
    "definitionJa": "植生や生態系を空間構成に組み込む",
    "path": "M12 22V9M12 15Q2 15 3 5Q12 5 12 15M12 10Q22 10 21 1Q12 1 12 10"
  },
  {
    "id": "climate",
    "en": "Climate",
    "ja": "気候",
    "definitionJa": "日射・風・雨・熱への具体的な設計",
    "path": "M2 12Q12 3 22 12M5 12V22M19 12V22M4 2L2 6M12 1L10 5M20 2L18 6"
  },
  {
    "id": "community",
    "en": "Community",
    "ja": "交流",
    "definitionJa": "共同利用や交流を支える空間・仕組み",
    "path": "M2 8a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M9 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"
  },
  {
    "id": "inclusion",
    "en": "Inclusion",
    "ja": "包摂",
    "definitionJa": "特定の利用障壁や多様な利用者の必要に対応",
    "path": "M3 22V2H15V22M15 2L22 7V22M1 22H24"
  },
  {
    "id": "time",
    "en": "Time",
    "ja": "時間",
    "definitionJa": "保存・転用・継承・既存建築の変化",
    "path": "M2 22V9H9V22M9 22V2H16V22M16 22V11H23V22"
  },
  {
    "id": "connection",
    "en": "Connection",
    "ja": "接続",
    "definitionJa": "街路や公共動線・離れた場所を空間的につなぐ",
    "path": "M2 1V7Q2 12 8 12H16Q22 12 22 18V23M2 23V18Q2 12 8 12M22 1V7Q22 12 16 12"
  },
  {
    "id": "material",
    "en": "Material",
    "ja": "素材",
    "definitionJa": "素材の性質や加工が設計の特徴をつくる",
    "path": "M3 6L12 2L21 6L12 10ZM3 12L12 16L21 12M3 18L12 22L21 18"
  },
  {
    "id": "structure",
    "en": "Structure",
    "ja": "構造",
    "definitionJa": "荷重支持や構法が設計の特徴をつくる",
    "path": "M2 21L12 3L22 21ZM7 12H17M2 21H22"
  },
  {
    "id": "space",
    "en": "Space",
    "ja": "空間",
    "definitionJa": "特徴的な断面・空間の重なりや構成",
    "path": "M3 4H21V20H3ZM3 12H14V4M14 12V20"
  }
] as const
export type PerspectiveId = typeof perspectives[number]['id']
export type PerspectiveEvidence = { id: PerspectiveId; source: string; en: string; ja: string }
const evidence: Record<string, PerspectiveEvidence[]> = {
  "SGM-0098": [
    {
      "id": "time",
      "source": "https://woha.net/project/21-carpenter/",
      "en": "Conserved 1936 shophouses and a contemporary addition.",
      "ja": "1936年のショップハウスの保存と増築。"
    },
    {
      "id": "climate",
      "source": "https://woha.net/project/21-carpenter/",
      "en": "Perforated facade shades the inner envelope.",
      "ja": "有孔外皮による日射遮蔽。"
    },
    {
      "id": "material",
      "source": "https://woha.net/project/21-carpenter/",
      "en": "Perforated aluminium panels incorporate remittance-letter text.",
      "ja": "送金書簡の文字を組み込んだ有孔アルミ外皮。"
    }
  ],
  "SGM-0095": [
    {
      "id": "nature",
      "source": "https://woha.net/project/kampung-admiralty/",
      "en": "Integrated greenery and ecosystem design.",
      "ja": "緑化と生態系を組み込む設計。"
    },
    {
      "id": "community",
      "source": "https://woha.net/project/kampung-admiralty/",
      "en": "Public facilities and services co-located.",
      "ja": "公共施設・サービスの複合化。"
    },
    {
      "id": "inclusion",
      "source": "https://woha.net/project/kampung-admiralty/",
      "en": "Prototype addressing an ageing population.",
      "ja": "高齢化に対応する施設構成。"
    }
  ],
  "SGM-0102": [
    {
      "id": "nature",
      "source": "https://woha.net/project/oasia-hotel-downtown/",
      "en": "Sky gardens within the tower.",
      "ja": "高層建築内の空中庭園。"
    },
    {
      "id": "space",
      "source": "https://woha.net/project/oasia-hotel-downtown/",
      "en": "Multiple elevated ground levels.",
      "ja": "地上階に相当する空間を立体的に重ねる。"
    }
  ],
  "SGM-0103": [
    {
      "id": "climate",
      "source": "https://woha.net/project/school-of-the-arts-singapore/",
      "en": "Design promotes breezes in a tropical urban setting.",
      "ja": "熱帯都市で風を取り込む設計。"
    }
  ],
  "SGM-0109": [
    {
      "id": "time",
      "source": "https://www.studiomilou.sg/projects/the-national-gallery-singapore/",
      "en": "Conservation and restoration retain the historic character.",
      "ja": "歴史的建築の保存・修復と転用。"
    }
  ],
  "SGM-0096": [
    {
      "id": "climate",
      "source": "https://woha.net/project/skyville-dawson/",
      "en": "Naturally ventilated shared terraces.",
      "ja": "自然通風の共用テラス。"
    },
    {
      "id": "community",
      "source": "https://woha.net/project/skyville-dawson/",
      "en": "Groups of homes share terraces and gardens.",
      "ja": "住戸群がテラスと庭園を共有。"
    },
    {
      "id": "nature",
      "source": "https://woha.net/project/skyville-dawson/",
      "en": "Sky gardens integrated into housing.",
      "ja": "住宅に組み込まれた空中庭園。"
    }
  ],
  "SGM-0097": [
    {
      "id": "time",
      "source": "https://woha.net/project/enabling-village/",
      "en": "Adaptive reuse of a vocational institute.",
      "ja": "旧職業訓練施設の転用。"
    },
    {
      "id": "inclusion",
      "source": "https://woha.net/project/enabling-village/",
      "en": "Accessible spaces integrate people with disabilities.",
      "ja": "障害のある人の参加を支えるアクセス設計。"
    },
    {
      "id": "community",
      "source": "https://woha.net/project/enabling-village/",
      "en": "Design supports shared community life.",
      "ja": "地域で共に過ごす環境。"
    }
  ],
  "dpa-our-tampines-hub": [
    {
      "id": "community",
      "source": "https://www.dpa.com.sg/projects/our-tampines-hub/",
      "en": "Integrated hub developed with residents and agencies.",
      "ja": "住民と公共機関の参加による複合拠点。"
    },
    {
      "id": "inclusion",
      "source": "https://www.dpa.com.sg/projects/our-tampines-hub/",
      "en": "Facilities serve diverse age and interest groups.",
      "ja": "多様な年齢・関心の利用者に対応。"
    }
  ],
  "SGM-0005": [
    {
      "id": "community",
      "source": "https://www.dpa.com.sg/projects/one-punggol/",
      "en": "Integrated community hub.",
      "ja": "地域の複合交流拠点。"
    }
  ],
  "SGM-0008": [
    {
      "id": "nature",
      "source": "https://www.dpa.com.sg/projects/bukit-canberra/",
      "en": "Regenerative design on a wooded site.",
      "ja": "樹林地での再生型環境設計。"
    },
    {
      "id": "community",
      "source": "https://www.dpa.com.sg/projects/bukit-canberra/",
      "en": "Integrated community, sports and lifestyle hub.",
      "ja": "地域・スポーツ・生活の複合拠点。"
    }
  ],
  "SGM-0104": [
    {
      "id": "nature",
      "source": "https://www.safdiearchitects.com/projects/jewel-changi-airport",
      "en": "Nature integrated with marketplace and airport experience.",
      "ja": "空港・商業空間と自然の統合。"
    }
  ],
  "SGM-0127": [
    {
      "id": "connection",
      "source": "https://pda.designsingapore.org/award-recipients/2009/henderson-waves/",
      "en": "Pedestrian bridge connects two parks.",
      "ja": "二つの公園を結ぶ歩行者橋。"
    },
    {
      "id": "structure",
      "source": "https://pda.designsingapore.org/award-recipients/2009/henderson-waves/",
      "en": "Continuous steel structure forms a wave profile.",
      "ja": "波形をつくる連続した鉄骨構造。"
    }
  ],
  "SGM-0144": [
    {
      "id": "nature",
      "source": "https://pda.designsingapore.org/award-recipients/2011/khoo-teck-puat-hospital/",
      "en": "Garden courtyard integrates the adjacent pond.",
      "ja": "庭園と隣接する池の統合。"
    },
    {
      "id": "climate",
      "source": "https://pda.designsingapore.org/award-recipients/2011/khoo-teck-puat-hospital/",
      "en": "Ward placement prioritises natural ventilation.",
      "ja": "自然通風を重視した病棟配置。"
    },
    {
      "id": "inclusion",
      "source": "https://pda.designsingapore.org/award-recipients/2011/khoo-teck-puat-hospital/",
      "en": "Patient needs inform specialised facilities.",
      "ja": "患者の多様な必要に応じた施設。"
    }
  ],
  "SGM-0115": [
    {
      "id": "time",
      "source": "https://pda.designsingapore.org/award-recipients/2016/national-design-centre/",
      "en": "Transformation and adaptive reuse.",
      "ja": "既存施設の転用。"
    }
  ],
  "SGM-0122": [
    {
      "id": "community",
      "source": "https://pda.designsingapore.org/award-recipients/2007/bishan-community-library/",
      "en": "Library conceived as a local community centre.",
      "ja": "地域の中心となる図書館。"
    }
  ],
  "SGM-0128": [
    {
      "id": "community",
      "source": "https://www.safdiearchitects.com/projects/surbana-jurong-campus",
      "en": "Campus resources and amenities welcome the wider community.",
      "ja": "地域にも開かれたキャンパス施設。"
    }
  ]
}
export const getPerspectiveEvidence = (buildingId: string): readonly PerspectiveEvidence[] => evidence[buildingId] ?? []
export const getPerspectiveIds = (buildingId: string): PerspectiveId[] => getPerspectiveEvidence(buildingId).map(item=>item.id)

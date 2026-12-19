// src/data/cycleKnowledgeBase.json
var cycleKnowledgeBase_default = {
  version: 1,
  phases: {
    menstrual: {
      emoji: "🩸",
      name: {
        en: "Menstrual phase",
        ru: "Менструальная фаза"
      },
      short: {
        en: "Period",
        ru: "Месячные"
      },
      days: {
        en: "Days 1–5",
        ru: "Дни 1–5"
      },
      hormones: {
        en: "Estrogen and progesterone are at their lowest. The uterine lining sheds, and prostaglandins make the uterus contract, which causes cramps.",
        ru: "Эстроген и прогестерон на минимуме. Слизистая матки отторгается, а простагландины вызывают сокращения матки — отсюда спазмы."
      },
      herState: {
        en: "Physical pain, cramps, low energy and tiredness. She may want warmth, comfort food and quiet time.",
        ru: "Боль, спазмы, мало сил, усталость. Хочется тепла, вкусной еды и покоя."
      },
      selfCare: [
        {
          en: "Use a heating pad on your lower belly or back",
          ru: "Грелка на низ живота или поясницу"
        },
        {
          en: "Drink warm drinks and eat iron-rich foods",
          ru: "Тёплое питьё и еда, богатая железом"
        },
        {
          en: "Gentle walks or stretching can ease cramps",
          ru: "Лёгкая прогулка или растяжка снимают спазмы"
        }
      ],
      quest: {
        title: {
          en: "Comfort mode",
          ru: "Режим заботы"
        },
        actions: [
          {
            en: "Bring a heating pad for her tummy 🔥",
            ru: "Принеси грелку на животик 🔥"
          },
          {
            en: "Make her hot tea or warm water ☕",
            ru: "Сделай горячий чай или тёплую воду ☕"
          },
          {
            en: "Bring lots of sweets: chocolate helps her mood and endorphins 🍫",
            ru: "Принеси побольше сладкого: шоколад поднимает настроение 🍫"
          },
          {
            en: "Be extra gentle, understanding and affectionate 🤍",
            ru: "Будь особенно нежным, понимающим и ласковым 🤍"
          },
          {
            en: "Take chores off her plate today",
            ru: "Возьми бытовые дела на себя"
          }
        ],
        avoid: [
          {
            en: "Don't plan big outings or long walks",
            ru: "Не планируй больших выходов и долгих прогулок"
          },
          {
            en: `Don't joke about her being "on her period"`,
            ru: "Не шути про «эти дни»"
          }
        ]
      },
      shareLine: {
        en: "Comfort mode: heating pad, tea, sweets and lots of gentleness.",
        ru: "Режим заботы: грелка, чай, сладкое и много нежности."
      }
    },
    follicular: {
      emoji: "🌱",
      name: {
        en: "Follicular phase",
        ru: "Фолликулярная фаза"
      },
      short: {
        en: "Follicular",
        ru: "Фолликулярная"
      },
      days: {
        en: "Days 6–12",
        ru: "Дни 6–12"
      },
      hormones: {
        en: "Estrogen rises steadily as follicles in the ovary mature. Rising estrogen lifts mood, energy and sociability.",
        ru: "Эстроген растёт по мере созревания фолликулов. Это поднимает настроение, энергию и желание общаться."
      },
      herState: {
        en: "High energy, feeling great, social and open to new things. Skin often looks its best.",
        ru: "Много энергии, хорошее самочувствие, хочется общения и нового. Кожа часто выглядит лучше всего."
      },
      selfCare: [
        {
          en: "Great time for harder workouts",
          ru: "Отличное время для интенсивных тренировок"
        },
        {
          en: "Start new projects and make plans",
          ru: "Начинай новые проекты и строй планы"
        }
      ],
      quest: {
        title: {
          en: "Adventure window",
          ru: "Окно приключений"
        },
        actions: [
          {
            en: "Her energy is high! Plan a fun date 🎉",
            ru: "У неё много энергии! Спланируй классное свидание 🎉"
          },
          {
            en: "Organize an activity: bowling, skating, a hike, a class",
            ru: "Организуй активность: боулинг, каток, поход, мастер-класс"
          },
          {
            en: "Take her somewhere new she's never been",
            ru: "Своди её туда, где она ещё не была"
          },
          {
            en: "Meet up with friends together",
            ru: "Встретьтесь с друзьями вместе"
          }
        ],
        avoid: [
          {
            en: "Don't waste this window on the couch every night",
            ru: "Не проводи это окно каждый вечер на диване"
          }
        ]
      },
      shareLine: {
        en: "High-energy window: time for a fun date somewhere new!",
        ru: "Окно энергии: время для свидания в новом месте!"
      }
    },
    ovulation: {
      emoji: "✨",
      name: {
        en: "Ovulation",
        ru: "Овуляция"
      },
      short: {
        en: "Ovulation",
        ru: "Овуляция"
      },
      days: {
        en: "Days 13–16",
        ru: "Дни 13–16"
      },
      hormones: {
        en: "Estrogen peaks and triggers an LH surge, which releases the egg. Testosterone also rises briefly, so libido and confidence peak.",
        ru: "Эстроген на пике и запускает выброс ЛГ — яйцеклетка выходит. Тестостерон тоже ненадолго растёт: пик либидо и уверенности."
      },
      herState: {
        en: "Peak libido, confident, attractive and flirty. Some feel a twinge on one side (mittelschmerz).",
        ru: "Пик либидо, уверенность, чувствует себя привлекательной. Иногда — лёгкая боль с одной стороны (овуляторная)."
      },
      selfCare: [
        {
          en: "Highest chance of pregnancy: plan accordingly",
          ru: "Самый высокий шанс беременности — учитывай это"
        },
        {
          en: "Great time for important conversations and presentations",
          ru: "Хорошее время для важных разговоров и выступлений"
        }
      ],
      quest: {
        title: {
          en: "Romance window",
          ru: "Окно романтики"
        },
        actions: [
          {
            en: "High intimacy window: prioritize romance 💋",
            ru: "Окно близости: романтика в приоритете 💋"
          },
          {
            en: "Plan a candle-lit dinner or a cozy night in 🕯️",
            ru: "Ужин при свечах или уютный вечер дома 🕯️"
          },
          {
            en: "Compliment her and flirt; she'll love it",
            ru: "Делай комплименты и флиртуй — она оценит"
          },
          {
            en: "Make time for quality bedroom time ❤️‍🔥",
            ru: "Найдите время друг для друга ❤️‍🔥"
          }
        ],
        avoid: [
          {
            en: "Fertile days: use protection unless you're trying for a baby",
            ru: "Фертильные дни — предохраняйтесь, если не планируете ребёнка"
          }
        ]
      },
      shareLine: {
        en: "Romance window: candles, compliments and quality time.",
        ru: "Окно романтики: свечи, комплименты и время вдвоём."
      }
    },
    luteal: {
      emoji: "🌙",
      name: {
        en: "Luteal phase / PMS",
        ru: "Лютеиновая фаза / ПМС"
      },
      short: {
        en: "Luteal",
        ru: "Лютеиновая"
      },
      days: {
        en: "Last 7–10 days before the period",
        ru: "Последние 7–10 дней до месячных"
      },
      hormones: {
        en: "Progesterone rises, then progesterone and estrogen both drop sharply before the period. The drop affects serotonin, which brings mood dips, water retention and cravings.",
        ru: "Прогестерон растёт, а затем прогестерон и эстроген резко падают перед месячными. Это влияет на серотонин: перепады настроения, отёки и тяга к сладкому."
      },
      herState: {
        en: "Mood dips, irritability, water retention and facial puffiness, bloating, sore breasts, cravings. She may feel self-conscious about how she looks.",
        ru: "Перепады настроения, раздражительность, отёки (в том числе лица), вздутие, чувствительная грудь, тяга к сладкому. Может переживать из-за внешности."
      },
      selfCare: [
        {
          en: "Less salt and caffeine helps with bloating",
          ru: "Меньше соли и кофеина — меньше отёков"
        },
        {
          en: "Magnesium-rich foods: dark chocolate, nuts, bananas",
          ru: "Продукты с магнием: тёмный шоколад, орехи, бананы"
        },
        {
          en: "Prioritize sleep; you need more of it now",
          ru: "Высыпайся — сейчас сна нужно больше"
        }
      ],
      quest: {
        title: {
          en: "Crucial care window",
          ru: "Критическое окно заботы"
        },
        actions: [
          {
            en: "Buy flowers and her favorite sweets 💐🍫",
            ru: "Купи цветы и её любимые сладости 💐🍫"
          },
          {
            en: "Give lots of hugs 🤗",
            ru: "Обнимай как можно чаще 🤗"
          },
          {
            en: "Reassure her she looks beautiful, especially when she feels puffy",
            ru: "Говори, что она красивая, особенно когда ей кажется, что она отекла"
          },
          {
            en: "Be extra attentive and patient so she doesn't spiral",
            ru: "Будь внимательным и терпеливым, чтобы она не накручивала себя"
          },
          {
            en: "Don't take mood swings personally: it's hormones, not you",
            ru: "Не принимай перепады настроения на свой счёт — это гормоны"
          }
        ],
        avoid: [
          {
            en: "Don't start serious arguments or big decisions now",
            ru: "Не начинай серьёзных споров и важных решений"
          },
          {
            en: "Never comment on weight or bloating",
            ru: "Никаких комментариев про вес или отёки"
          }
        ]
      },
      shareLine: {
        en: 'PMS zone: flowers, sweets, extra hugs and "you look beautiful".',
        ru: "Зона ПМС: цветы, сладости, объятия и «ты прекрасна»."
      }
    }
  },
  categories: {
    physical: {
      en: "Physical",
      ru: "Тело"
    },
    energy: {
      en: "Cravings & Energy",
      ru: "Аппетит и энергия"
    },
    mood: {
      en: "Mood & Libido",
      ru: "Настроение и либидо"
    }
  },
  symptoms: {
    cramps: {
      category: "physical",
      emoji: "⚡",
      label: {
        en: "Cramps",
        ru: "Спазмы"
      },
      partnerTips: [
        {
          en: "Heating pad on her lower belly or back",
          ru: "Грелка на низ живота или поясницу"
        },
        {
          en: "Gentle lower-back massage in slow circles",
          ru: "Мягкий массаж поясницы круговыми движениями"
        },
        {
          en: "Painkiller she usually takes + a glass of water",
          ru: "Обезболивающее, которое она обычно принимает, + стакан воды"
        }
      ],
      doctorHint: {
        en: "Pain that stops normal life or doesn't respond to painkillers is worth checking with a gynecologist.",
        ru: "Если боль мешает жить или не снимается обезболивающими — стоит сходить к гинекологу."
      },
      why: {
        en: "Your uterus is gently squeezing to release its lining. Hormone-like messengers called prostaglandins cause the contractions, and they peak in the first 1–2 days. It's your body doing a reset, and it eases soon.",
        ru: "Матка мягко сокращается, чтобы обновить слизистую. Эти сокращения вызывают простагландины, и пик обычно приходится на первые 1–2 дня. Так тело делает перезагрузку, скоро станет легче."
      },
      whyByPhase: {
        ovulation: {
          en: "A one-sided twinge mid-cycle is often the follicle releasing an egg (mittelschmerz). It's a sign your cycle is working, and it usually fades within a day.",
          ru: "Лёгкая боль с одной стороны в середине цикла — часто выход яйцеклетки (овуляторная боль). Это знак, что цикл работает, и обычно проходит за день."
        },
        luteal: {
          en: "Pre-period cramps mean prostaglandins are rising as your body prepares for the next cycle. Your period is close, and relief comes with it.",
          ru: "Спазмы перед месячными — простагландины растут, тело готовится к новому циклу. Месячные близко, а с ними и облегчение."
        }
      },
      selfCare: [
        {
          en: "Heat on your lower belly relaxes the muscles",
          ru: "Тепло на низ живота расслабляет мышцы"
        },
        {
          en: "Gentle movement such as walking or yoga boosts blood flow",
          ru: "Лёгкое движение — прогулка или йога — улучшает кровоток"
        },
        {
          en: "Your usual pain relief works best taken early",
          ru: "Привычное обезболивающее лучше принимать заранее"
        }
      ]
    },
    soreBreasts: {
      category: "physical",
      emoji: "🎈",
      label: {
        en: "Sore breasts",
        ru: "Грудь болит"
      },
      partnerTips: [
        {
          en: "Hug gently: no tight squeezes today",
          ru: "Обнимай аккуратно — без крепких сжатий"
        },
        {
          en: "Suggest a soft bra / comfy clothes evening",
          ru: "Предложи вечер в мягкой домашней одежде"
        }
      ],
      why: {
        en: "Progesterone makes breast tissue hold a little more fluid and the milk ducts swell slightly. It's a classic sign your body ovulated and the cycle is right on track.",
        ru: "Прогестерон задерживает немного жидкости в тканях груди, протоки слегка набухают. Это классический признак того, что овуляция была и цикл идёт по плану."
      },
      whyByPhase: {
        ovulation: {
          en: "The estrogen peak around ovulation can make your breasts tender for a day or two. Totally normal.",
          ru: "Пик эстрогена около овуляции может сделать грудь чувствительной на день-два. Это нормально."
        }
      },
      selfCare: [
        {
          en: "A soft, supportive bra helps, even at night",
          ru: "Мягкий поддерживающий бюстгальтер помогает, даже ночью"
        },
        {
          en: "Less salt and caffeine reduces the swelling",
          ru: "Меньше соли и кофеина — меньше отёчность"
        },
        {
          en: "A warm shower or a cool compress, whichever feels better",
          ru: "Тёплый душ или прохладный компресс — что приятнее"
        }
      ]
    },
    headache: {
      category: "physical",
      emoji: "🤕",
      label: {
        en: "Headache",
        ru: "Головная боль"
      },
      partnerTips: [
        {
          en: "Bring her usual painkiller + a big glass of water",
          ru: "Принеси её обычное обезболивающее + большой стакан воды"
        },
        {
          en: "Dim the lights and keep things quiet",
          ru: "Приглуши свет и не шуми"
        },
        {
          en: "Offer a gentle neck and temple massage",
          ru: "Предложи мягкий массаж шеи и висков"
        }
      ],
      doctorHint: {
        en: "A sudden severe headache, or one with vision changes, needs a doctor.",
        ru: "Внезапная сильная головная боль или боль с нарушением зрения — повод обратиться к врачу."
      },
      why: {
        en: "Your brain is sensitive to estrogen. When estrogen drops quickly, like right before or during your period, some people get headaches. It's hormonal, not something you did.",
        ru: "Мозг чувствителен к эстрогену. Когда эстроген быстро падает (перед месячными и в первые дни), может болеть голова. Это гормоны, а не твоя вина."
      },
      whyByPhase: {
        ovulation: {
          en: "Estrogen rises fast and then dips around ovulation, which can trigger a short headache. It usually passes in a day.",
          ru: "Около овуляции эстроген резко растёт и чуть падает — это может вызвать короткую головную боль. Обычно проходит за день."
        }
      },
      selfCare: [
        {
          en: "Drink a big glass of water, since dehydration makes it worse",
          ru: "Большой стакан воды: обезвоживание усиливает боль"
        },
        {
          en: "Dim the lights and take a screen break",
          ru: "Приглуши свет, отдохни от экрана"
        },
        {
          en: "Regular meals keep blood sugar steady",
          ru: "Регулярная еда держит сахар ровным"
        }
      ]
    },
    bloating: {
      category: "physical",
      emoji: "🎐",
      label: {
        en: "Bloating / swelling",
        ru: "Вздутие / отёки"
      },
      partnerTips: [
        {
          en: "Avoid salty food and fizzy drinks: cook something light",
          ru: "Без солёного и газировки — приготовь что-то лёгкое"
        },
        {
          en: "Peppermint or ginger tea helps",
          ru: "Мятный или имбирный чай помогает"
        },
        {
          en: "Tell her she looks beautiful: she feels puffy",
          ru: "Скажи, что она красивая — ей кажется, что она отекла"
        }
      ],
      why: {
        en: "Progesterone slows digestion a little, and the hormone shift before your period makes your body hold on to water. That puffy feeling is temporary, and it usually disappears once your period starts.",
        ru: "Прогестерон немного замедляет пищеварение, а гормональный сдвиг перед месячными задерживает воду. Это ощущение временное и обычно уходит, когда начинаются месячные."
      },
      whyByPhase: {
        menstrual: {
          en: "Prostaglandins affect your gut as well as your uterus, so some bloating early in your period is common. It settles in a few days.",
          ru: "Простагландины влияют и на кишечник, поэтому вздутие в начале месячных — частое явление. Проходит за несколько дней."
        }
      },
      selfCare: [
        {
          en: "Less salt, more water: it really helps",
          ru: "Меньше соли, больше воды — правда помогает"
        },
        {
          en: "Peppermint or ginger tea soothes digestion",
          ru: "Мятный или имбирный чай успокаивает пищеварение"
        },
        {
          en: "Bananas and avocados help balance fluids",
          ru: "Бананы и авокадо помогают балансу жидкости"
        }
      ]
    },
    fatigue: {
      category: "physical",
      emoji: "😴",
      label: {
        en: "Fatigue",
        ru: "Усталость"
      },
      partnerTips: [
        {
          en: "Let her rest: take over dinner and chores",
          ru: "Дай ей отдохнуть — ужин и дела на тебе"
        },
        {
          en: "Plan a cozy movie night instead of going out",
          ru: "Уютный вечер с фильмом вместо выхода"
        }
      ],
      why: {
        en: "Low hormones during your period, plus blood loss, can leave you drained. Your body is working hard, so needing more rest is a sign of good self-awareness, not laziness.",
        ru: "Низкий уровень гормонов во время месячных и потеря крови забирают силы. Тело много работает, и потребность в отдыхе — это забота о себе, а не лень."
      },
      whyByPhase: {
        luteal: {
          en: "Progesterone has a calming, sleepy effect, and your body temperature rises slightly. Feeling tired now is normal. Rest is productive too.",
          ru: "Прогестерон действует успокаивающе и усыпляюще, а температура тела слегка повышается. Усталость сейчас — норма. Отдых — тоже продуктивность."
        }
      },
      selfCare: [
        {
          en: "Go to bed 30 minutes earlier tonight",
          ru: "Ложись спать на 30 минут раньше"
        },
        {
          en: "Iron-rich food: lentils, spinach, red meat",
          ru: "Продукты с железом: чечевица, шпинат, красное мясо"
        },
        {
          en: "A short walk in daylight lifts energy",
          ru: "Короткая прогулка при дневном свете бодрит"
        }
      ]
    },
    acne: {
      category: "physical",
      emoji: "🔴",
      label: {
        en: "Acne",
        ru: "Высыпания"
      },
      partnerTips: [
        {
          en: "Don't mention it. Tell her she's gorgeous",
          ru: "Не упоминай. Скажи, что она прекрасна"
        }
      ],
      why: {
        en: "Before your period, estrogen drops while testosterone stays steady, so your skin makes a bit more oil. Breakouts now are hormonal, they come and go with your cycle, and they don't define how you look.",
        ru: "Перед месячными эстроген падает, а тестостерон остаётся прежним, и кожа выделяет чуть больше себума. Высыпания сейчас гормональные, они приходят и уходят с циклом и не определяют твою красоту."
      },
      selfCare: [
        {
          en: "A gentle cleanser, no scrubbing",
          ru: "Мягкое очищение, без скрабов"
        },
        {
          en: "Change your pillowcase and keep your hands off your face",
          ru: "Смени наволочку, не трогай лицо руками"
        },
        {
          en: "It usually clears up after your period starts",
          ru: "Обычно проходит после начала месячных"
        }
      ]
    },
    cravingSweets: {
      category: "energy",
      emoji: "🍫",
      label: {
        en: "Craving sweets",
        ru: "Хочется сладкого"
      },
      partnerTips: [
        {
          en: "Show up with her favorite dessert, no questions asked",
          ru: "Принеси её любимый десерт без лишних вопросов"
        },
        {
          en: "Dark chocolate is a win: magnesium + mood boost",
          ru: "Тёмный шоколад — магний и настроение"
        }
      ],
      why: {
        en: "Before your period, serotonin (the feel-good chemical) dips, and your body burns a little more energy. Craving sugar is your brain asking for a mood boost. Totally normal, so enjoy it kindly.",
        ru: "Перед месячными серотонин (гормон хорошего настроения) снижается, а тело тратит чуть больше энергии. Тяга к сладкому — мозг просит поднять настроение. Это нормально, побалуй себя."
      },
      whyByPhase: {
        menstrual: {
          en: "Low hormones and low energy make your brain look for quick fuel. A little chocolate (with magnesium!) is a fine answer.",
          ru: "Низкие гормоны и мало сил — мозг ищет быстрое топливо. Немного шоколада (с магнием!) — отличный ответ."
        }
      },
      selfCare: [
        {
          en: "Dark chocolate: magnesium plus a mood lift",
          ru: "Тёмный шоколад: магний и хорошее настроение"
        },
        {
          en: "Pair sweets with protein to avoid an energy crash",
          ru: "Сочетай сладкое с белком, чтобы не было упадка сил"
        },
        {
          en: "Regular meals keep cravings calmer",
          ru: "Регулярная еда смягчает тягу"
        }
      ]
    },
    highEnergy: {
      category: "energy",
      emoji: "⚡️",
      label: {
        en: "High energy",
        ru: "Много энергии"
      },
      partnerTips: [
        {
          en: "Suggest something active together: walk, dance, sport",
          ru: "Предложи что-то активное вместе: прогулку, танцы, спорт"
        }
      ],
      why: {
        en: "Rising estrogen boosts energy, mood and motivation. This is your power window, great for workouts, plans and fun.",
        ru: "Растущий эстроген добавляет энергии, настроения и мотивации. Это твоё окно силы: отлично для тренировок, планов и веселья."
      },
      whyByPhase: {
        luteal: {
          en: "A good-energy day in the second half of your cycle is a gift. Use it, but keep some reserves for the days ahead.",
          ru: "Энергичный день во второй половине цикла — подарок. Используй его, но оставь силы на ближайшие дни."
        }
      },
      selfCare: [
        {
          en: "Try a harder workout or something new",
          ru: "Попробуй тренировку посложнее или что-то новое"
        },
        {
          en: "Tackle the task you've been putting off",
          ru: "Возьмись за дело, которое откладывала"
        }
      ]
    },
    lowEnergy: {
      category: "energy",
      emoji: "🪫",
      label: {
        en: "Low energy",
        ru: "Мало энергии"
      },
      partnerTips: [
        {
          en: "Keep plans low-key; order her favorite food",
          ru: "Без больших планов — закажи её любимую еду"
        }
      ],
      why: {
        en: "Your energy naturally rises and falls with your hormones. A low day is part of the rhythm, not a failure. Your body is asking you to slow down a little.",
        ru: "Энергия естественно меняется вместе с гормонами. Вялый день — часть ритма, а не неудача. Тело просит немного притормозить."
      },
      whyByPhase: {
        luteal: {
          en: "Progesterone is high and estrogen is dipping, so slower days are expected before your period. Lower the bar and be gentle with yourself.",
          ru: "Прогестерон высокий, эстроген снижается, поэтому медленные дни перед месячными ожидаемы. Снизь планку и будь к себе бережна."
        },
        menstrual: {
          en: "Hormones are at their lowest during your period. Rest now, and energy usually returns within a few days.",
          ru: "Во время месячных гормоны на минимуме. Отдыхай: энергия обычно возвращается через несколько дней."
        }
      },
      selfCare: [
        {
          en: "Choose one important thing today and let the rest wait",
          ru: "Выбери одно важное дело на сегодня, остальное подождёт"
        },
        {
          en: "Stretching instead of an intense workout",
          ru: "Растяжка вместо интенсивной тренировки"
        }
      ]
    },
    highLibido: {
      category: "mood",
      emoji: "🔥",
      label: {
        en: "High libido",
        ru: "Высокое либидо"
      },
      partnerTips: [
        {
          en: "Make time for each other tonight 😉",
          ru: "Найди время для вас двоих сегодня вечером 😉"
        }
      ],
      why: {
        en: "Around ovulation, estrogen and a small rise in testosterone peak, and nature turns up desire and confidence. Feeling attractive right now is literally biology.",
        ru: "Около овуляции эстроген и немного тестостерона на пике, и природа усиливает желание и уверенность. Чувствовать себя привлекательной сейчас — это буквально биология."
      },
      selfCare: [
        {
          en: "Fertile window: use protection unless you're trying for a baby",
          ru: "Фертильное окно: предохраняйтесь, если не планируете ребёнка"
        },
        {
          en: "Enjoy the confidence, and plan something fun",
          ru: "Наслаждайся уверенностью и запланируй что-то приятное"
        }
      ]
    },
    moodSwings: {
      category: "mood",
      emoji: "🎢",
      label: {
        en: "Mood swings",
        ru: "Перепады настроения"
      },
      partnerTips: [
        {
          en: "Stay calm and patient; don't argue back",
          ru: "Сохраняй спокойствие и терпение, не спорь"
        },
        {
          en: 'Ask "what would help right now?"',
          ru: "Спроси: «Чем я могу помочь прямо сейчас?»"
        }
      ],
      why: {
        en: 'Estrogen and progesterone change fast before your period, and they affect serotonin. Big feelings now are chemistry, not you being "too much". They pass.',
        ru: "Эстроген и прогестерон быстро меняются перед месячными и влияют на серотонин. Сильные эмоции сейчас — химия, а не то, что ты «слишком». Это пройдёт."
      },
      selfCare: [
        {
          en: 'Name it: "this is hormones, it will pass"',
          ru: "Назови это: «это гормоны, это пройдёт»"
        },
        {
          en: "Move your body: even 10 minutes helps mood",
          ru: "Подвигайся: даже 10 минут улучшают настроение"
        },
        {
          en: "Postpone big decisions a few days if you can",
          ru: "По возможности отложи важные решения на пару дней"
        }
      ]
    },
    sensitive: {
      category: "mood",
      emoji: "🥺",
      label: {
        en: "Sensitive / sad",
        ru: "Чувствительная / грустно"
      },
      partnerTips: [
        {
          en: "Listen without fixing. Just hold her",
          ru: "Выслушай, не пытаясь «решить». Просто обними"
        },
        {
          en: "Remind her how much you love her",
          ru: "Напомни, как сильно ты её любишь"
        }
      ],
      why: {
        en: "The hormone drop before your period lowers serotonin, which makes everything feel a bit more intense. Your feelings are valid, and this tenderness is temporary.",
        ru: "Падение гормонов перед месячными снижает серотонин, и всё воспринимается острее. Твои чувства важны, а эта ранимость временна."
      },
      selfCare: [
        {
          en: "Cozy plans: blanket, favorite show, warm drink",
          ru: "Уют: плед, любимый сериал, тёплый напиток"
        },
        {
          en: "Reach out to someone you love",
          ru: "Напиши тому, кого любишь"
        },
        {
          en: "Write down three things you did well today",
          ru: "Запиши три вещи, которые сегодня получились"
        }
      ]
    },
    irritable: {
      category: "mood",
      emoji: "😤",
      label: {
        en: "Irritable",
        ru: "Раздражительность"
      },
      partnerTips: [
        {
          en: "Give her space if she wants it, and snacks",
          ru: "Дай ей пространство, если она хочет, и вкусняшек"
        },
        {
          en: "Don't take sharp words personally",
          ru: "Не принимай резкие слова на свой счёт"
        }
      ],
      why: {
        en: "Falling progesterone and estrogen make your nervous system more reactive before your period. Shorter patience is a hormonal effect, not a character flaw.",
        ru: "Снижение прогестерона и эстрогена делает нервную систему реактивнее перед месячными. Меньше терпения — эффект гормонов, а не черта характера."
      },
      selfCare: [
        {
          en: "Take a 10-minute break alone when you need it",
          ru: "Возьми 10 минут тишины, когда нужно"
        },
        {
          en: "Cut back on caffeine; eat regularly",
          ru: "Меньше кофеина, регулярная еда"
        },
        {
          en: 'Tell people: "I need a little space today"',
          ru: "Скажи близким: «Мне сегодня нужно немного пространства»"
        }
      ]
    }
  },
  wants: [
    {
      id: "flowers",
      emoji: "💐",
      text: {
        en: "I want flowers",
        ru: "Хочу цветы"
      }
    },
    {
      id: "choco",
      emoji: "🍫",
      text: {
        en: "I want chocolate",
        ru: "Хочу шоколадку"
      }
    },
    {
      id: "sweets",
      emoji: "🧁",
      text: {
        en: "Bring me something sweet",
        ru: "Принеси что-нибудь сладкое"
      }
    },
    {
      id: "hugs",
      emoji: "🤗",
      text: {
        en: "I need hugs",
        ru: "Мне нужны обнимашки"
      }
    },
    {
      id: "heat",
      emoji: "🔥",
      text: {
        en: "Heating pad please",
        ru: "Грелку, пожалуйста"
      }
    },
    {
      id: "tea",
      emoji: "☕",
      text: {
        en: "Make me tea",
        ru: "Сделай мне чай"
      }
    },
    {
      id: "massage",
      emoji: "💆‍♀️",
      text: {
        en: "I want a massage",
        ru: "Хочу массаж"
      }
    },
    {
      id: "pizza",
      emoji: "🍕",
      text: {
        en: "Feed me: pizza or takeout",
        ru: "Покорми меня: пицца или доставка"
      }
    },
    {
      id: "icecream",
      emoji: "🍦",
      text: {
        en: "Ice cream emergency",
        ru: "Срочно нужно мороженое"
      }
    },
    {
      id: "movie",
      emoji: "🎬",
      text: {
        en: "Cozy movie night",
        ru: "Уютный вечер с фильмом"
      }
    },
    {
      id: "date",
      emoji: "🥂",
      text: {
        en: "Take me on a date",
        ru: "Своди меня на свидание"
      }
    },
    {
      id: "beautiful",
      emoji: "🪞",
      text: {
        en: "Tell me I'm beautiful",
        ru: "Скажи, что я красивая"
      }
    },
    {
      id: "pills",
      emoji: "💊",
      text: {
        en: "Painkiller + water please",
        ru: "Таблетку и воды, пожалуйста"
      }
    },
    {
      id: "space",
      emoji: "🫧",
      text: {
        en: "I need some space today",
        ru: "Мне нужно немного побыть одной"
      }
    },
    {
      id: "call",
      emoji: "📞",
      text: {
        en: "Call me",
        ru: "Позвони мне"
      }
    },
    {
      id: "romance",
      emoji: "💋",
      text: {
        en: "Come home early 😉",
        ru: "Приходи сегодня пораньше 😉"
      }
    }
  ],
  alerts: {
    pms3: {
      title: {
        en: "🚨 ALERT! BUY FLOWERS 💐",
        ru: "🚨 ТРЕВОГА! КУПИ ЦВЕТЫ 💐"
      },
      body: {
        en: "PMS zone is on. Her period is due in ~3 days.\n\nToday's quest:\n• Flowers + her favorite sweets\n• Extra hugs\n• Tell her she looks beautiful\n• Patience: mood dips are hormones, not you",
        ru: "Начинается зона ПМС, месячные примерно через 3 дня.\n\nКвест на сегодня:\n• Цветы + любимые сладости\n• Больше объятий\n• Скажи, что она красивая\n• Терпение: перепады настроения — это гормоны, не ты"
      }
    },
    period1: {
      title: {
        en: "🚨 CODE RED: COMFORT MODE 🔥",
        ru: "🚨 КОД КРАСНЫЙ: РЕЖИМ ЗАБОТЫ 🔥"
      },
      titlePredicted: {
        en: "🚨 HEADS UP: PERIOD EXPECTED TODAY 🔥",
        ru: "🚨 ВНИМАНИЕ: МЕСЯЧНЫЕ ОЖИДАЮТСЯ СЕГОДНЯ 🔥"
      },
      body: {
        en: "Day 1 of her period.\n\nToday's quest:\n• Heating pad for her tummy\n• Hot tea or warm water\n• Chocolate & sweets\n• Be extra gentle and take chores off her plate",
        ru: "Первый день месячных.\n\nКвест на сегодня:\n• Грелка на животик\n• Горячий чай или тёплая вода\n• Шоколад и сладкое\n• Будь нежным и возьми дела на себя"
      }
    },
    follicular: {
      title: {
        en: "🎉 ALERT! PLAN A DATE",
        ru: "🎉 ТРЕВОГА! ПЛАНИРУЙ СВИДАНИЕ"
      },
      body: {
        en: "Her period is over and her energy is rising.\n\nThis week's quest:\n• Plan a fun date or an activity\n• Take her somewhere new\n• Say yes to adventures",
        ru: "Месячные закончились, энергия растёт.\n\nКвест недели:\n• Спланируй свидание или активность\n• Своди её в новое место\n• Соглашайся на приключения"
      }
    },
    ovulation: {
      title: {
        en: "💋 ALERT! ROMANCE WINDOW",
        ru: "💋 ТРЕВОГА! ОКНО РОМАНТИКИ"
      },
      body: {
        en: "Ovulation window starts: her libido and confidence are at their peak.\n\nQuest:\n• Candle-lit dinner or a cozy night in\n• Compliments & flirting\n• Quality time together\n\n(Fertile days: protect accordingly.)",
        ru: "Начинается окно овуляции: пик либидо и уверенности.\n\nКвест:\n• Ужин при свечах или уютный вечер\n• Комплименты и флирт\n• Время вдвоём\n\n(Фертильные дни — предохраняйтесь по ситуации.)"
      }
    },
    herWarning3: {
      title: {
        en: "🌸 Heads up: period in ~3 days",
        ru: "🌸 Напоминание: месячные примерно через 3 дня"
      },
      body: {
        en: 'Pack pads or tampons, plan some rest and be kind to yourself. When it starts, tap "Log period start" in Petal, and his alerts update automatically.',
        ru: "Положи средства гигиены в сумку, запланируй отдых и будь к себе бережна. Когда начнутся, нажми «Начались месячные» в Petal, и его напоминания обновятся сами."
      }
    },
    lateNudge: {
      title: {
        en: "🌸 Did your period start?",
        ru: "🌸 Месячные начались?"
      },
      body: {
        en: "It was expected 2 days ago. If it started, log it in Petal so his alerts stay accurate. If not, no worries: small delays are normal.",
        ru: "Их ждали 2 дня назад. Если начались, отметь в Petal, чтобы его напоминания были точными. Если нет, не переживай: небольшие задержки бывают."
      }
    },
    want: {
      title: {
        en: "🚨 ALERT FROM {name}!",
        ru: "🚨 СРОЧНО ОТ {name}!"
      }
    }
  },
  healthFlags: {
    shortCycles: {
      en: "Your average cycle is shorter than 21 days. Worth mentioning to a gynecologist.",
      ru: "Средний цикл короче 21 дня. Стоит обсудить с гинекологом."
    },
    longCycles: {
      en: "Your average cycle is longer than 35 days. Worth mentioning to a gynecologist.",
      ru: "Средний цикл длиннее 35 дней. Стоит обсудить с гинекологом."
    },
    veryIrregular: {
      en: "Cycle lengths vary by more than a week. Stress, travel or health changes can cause this; a doctor can check.",
      ru: "Длина циклов отличается больше чем на неделю. Причиной бывают стресс, перелёты или здоровье — врач может проверить."
    },
    longPeriod: {
      en: "A period longer than 7 days was logged. If it happens often, check with a doctor.",
      ru: "Отмечены месячные дольше 7 дней. Если это повторяется — проконсультируйся с врачом."
    }
  },
  disclaimer: {
    en: "Predictions are estimates based on your history and logged symptoms. They are not medical advice and not a method of contraception.",
    ru: "Прогнозы — это оценки на основе твоей истории и симптомов. Это не медицинская консультация и не метод контрацепции."
  },
  insightsTitle: {
    en: "Why you feel this 💗",
    ru: "Почему ты так себя чувствуешь 💗"
  },
  uplift: [
    {
      en: "Your body is doing exactly what it's designed to do. Be as kind to it as you'd be to your best friend.",
      ru: "Твоё тело делает ровно то, для чего создано. Будь к нему так же добра, как к лучшей подруге."
    },
    {
      en: "Every phase has its strengths, and this one too will pass and make room for the next.",
      ru: "У каждой фазы есть свои сильные стороны, и эта тоже пройдёт и уступит место следующей."
    },
    {
      en: "Noticing how you feel is a superpower. You're getting to know your rhythm.",
      ru: "Замечать своё состояние — суперсила. Ты узнаёшь свой ритм."
    },
    {
      en: "Rest is not a reward you have to earn. Today it's part of the plan.",
      ru: "Отдых не нужно заслуживать. Сегодня он часть плана."
    }
  ]
};

// src/lib/cycleEngine.js
var DAY_MS = 864e5;
var DEFAULTS = Object.freeze({
  cycleLength: 28,
  periodLength: 5,
  lutealLength: 14
});
var VALID_CYCLE = Object.freeze({ min: 15, max: 60 });
var TYPICAL_CYCLE = Object.freeze({ min: 21, max: 35 });
var SYMPTOM_IDS = Object.freeze([
  "cramps",
  "soreBreasts",
  "headache",
  "bloating",
  "fatigue",
  "acne",
  "cravingSweets",
  "highEnergy",
  "lowEnergy",
  "highLibido",
  "moodSwings",
  "sensitive",
  "irritable"
]);
var PHASES = Object.freeze(["menstrual", "follicular", "ovulation", "luteal"]);
var LADDER = Object.freeze({
  ovulation: {
    weights: { highLibido: 2, highEnergy: 1.5 },
    threshold: 3.5,
    // i.e. High Libido + High Energy on the same day
    searchRadius: 6
    // days around the calendar-predicted ovulation
  },
  pms: {
    weights: { soreBreasts: 1, bloating: 1, cravingSweets: 1, moodSwings: 0.5, irritable: 0.5, sensitive: 0.5 },
    threshold: 2,
    // e.g. Sore Breasts + Bloating, or + Craving Sweets
    minDaysAfterOvulation: 2,
    leadDays: 6
    // PMS symptoms typically start ~6 days before bleeding
  },
  maxShift: 5,
  // symptoms may move the forecast by at most ±5 days
  weights: { calendar: 1, ovulation: 1.5, pms: 1 }
});
function parseISO(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}
function toISO(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
function addDays(iso, n) {
  return toISO(parseISO(iso) + n * DAY_MS);
}
function diffDays(a, b) {
  return Math.round((parseISO(a) - parseISO(b)) / DAY_MS);
}
function isValidISO(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return toISO(parseISO(iso)) === iso;
}
function isoAtOffset(offsetMinutes, now = Date.now()) {
  return toISO(now + offsetMinutes * 6e4);
}
function buildTimeline({ periods, nextStart, ovulation, avgCycle, avgPeriod, luteal, today, horizon = 12, slideLate = true }) {
  const cycles = [];
  periods.forEach((p, i) => {
    const isLast = i === periods.length - 1;
    const next = isLast ? nextStart : periods[i + 1].start;
    cycles.push({
      start: p.start,
      end: p.end,
      next,
      ovulation: isLast ? ovulation : addDays(next, -luteal),
      predicted: false,
      current: isLast
    });
  });
  if (!cycles.length) return cycles;
  let start = slideLate && nextStart < today ? today : nextStart;
  if (cycles.length) cycles[cycles.length - 1].next = start;
  for (let k = 0; k < horizon; k++) {
    const next = addDays(start, avgCycle);
    cycles.push({
      start,
      end: addDays(start, avgPeriod - 1),
      next,
      ovulation: addDays(next, -luteal),
      predicted: true,
      current: false
    });
    start = next;
  }
  return cycles;
}
function findCycle(cycles, date) {
  for (let i = cycles.length - 1; i >= 0; i--) {
    if (cycles[i].start <= date) return date < cycles[i].next || i === cycles.length - 1 ? cycles[i] : null;
  }
  return null;
}
function dayInfo(date, cycles, { pmsOnset = null } = {}) {
  const c = findCycle(cycles, date);
  if (!c) return null;
  const cycleDay = diffDays(date, c.start) + 1;
  const isPeriod = date <= c.end;
  const ov = c.ovulation;
  const toOv = diffDays(date, ov);
  const isOvulation = toOv === 0;
  const isFertile = toOv >= -5 && toOv <= 1;
  const daysToNext = diffDays(c.next, date);
  let phase;
  if (isPeriod) phase = "menstrual";
  else if (toOv >= -1 && toOv <= 2) phase = "ovulation";
  else if (toOv < -1) phase = "follicular";
  else phase = "luteal";
  if (!isPeriod && c.current && pmsOnset && date >= pmsOnset) phase = "luteal";
  const isPms = phase === "luteal" && (daysToNext <= 7 || c.current && pmsOnset && date >= pmsOnset);
  let fertility = "low";
  if (!isPeriod) {
    if (toOv >= -2 && toOv <= 1) fertility = "high";
    else if (isFertile) fertility = "medium";
  }
  return {
    date,
    cycleDay,
    phase,
    isPeriod,
    periodPredicted: isPeriod && c.predicted,
    isOvulation,
    isFertile: isFertile && !isPeriod,
    isPms,
    fertility,
    daysToNext,
    cycle: c
  };
}
function forecastFromSync({ lastStart, nextStart, avgCycle, avgPeriod, luteal = DEFAULTS.lutealLength }, today, horizon = 6) {
  const periods = [{ start: lastStart, end: addDays(lastStart, avgPeriod - 1) }];
  return buildTimeline({
    periods,
    nextStart,
    ovulation: addDays(nextStart, -luteal),
    avgCycle,
    avgPeriod,
    luteal,
    today,
    horizon,
    slideLate: false
  });
}
function alertsForDate(date, cycles, { syncedNextStart = null } = {}) {
  const out = [];
  for (const c of cycles) {
    if (c.start === date) out.push({ type: "period1", to: "partner", cycleStart: c.start, predicted: c.predicted });
    if (addDays(c.end, 1) === date) out.push({ type: "follicular", to: "partner", cycleStart: c.start });
    if (addDays(c.ovulation, -1) === date) out.push({ type: "ovulation", to: "partner", cycleStart: c.start });
    if (addDays(c.next, -3) === date) {
      out.push({ type: "pms3", to: "partner", cycleStart: c.start });
      out.push({ type: "herWarning3", to: "her", cycleStart: c.start });
    }
  }
  if (syncedNextStart && addDays(syncedNextStart, 2) === date) {
    out.push({ type: "lateNudge", to: "her", cycleStart: syncedNextStart });
  }
  const seen = /* @__PURE__ */ new Set();
  return out.filter((a) => {
    const k = `${a.type}:${a.to}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
function partnerStatus(cycle, today) {
  if (!cycle?.lastStart || !cycle?.nextStart) return null;
  const cycles = forecastFromSync(cycle, today, 3);
  const info = dayInfo(today, cycles);
  if (!info) return null;
  const lateBy = diffDays(today, cycle.nextStart);
  if (lateBy > 0 && lateBy <= 10) {
    return { kind: "late", days: lateBy, cycleDay: diffDays(today, cycle.lastStart) + 1, phase: "luteal", fertility: "low", nextStart: cycle.nextStart, isPms: true };
  }
  if (info.isPeriod) {
    return { kind: "period", days: info.cycleDay, cycleDay: info.cycleDay, phase: "menstrual", fertility: "low", nextStart: info.cycle.next, isPms: false };
  }
  return {
    kind: info.phase === "ovulation" ? "ovulation" : "countdown",
    days: diffDays(info.cycle.next, today),
    cycleDay: info.cycleDay,
    phase: info.phase,
    fertility: info.fertility,
    nextStart: info.cycle.next,
    isPms: info.isPms
  };
}

// worker/src/index.js
var INIT_DATA_MAX_AGE = 30 * 86400;
var MAX_WISHES = 20;
var ruDays = (n) => {
  const a = n % 100;
  const b = n % 10;
  if (a > 10 && a < 20) return "дней";
  if (b === 1) return "день";
  if (b > 1 && b < 5) return "дня";
  return "дней";
};
var T = {
  en: {
    help: "I’m the Petal bot 🌸\n\n<b>She</b> tracks her cycle in the Petal app (button below).\n<b>He</b> joins with the invite link she sends from the Partner tab.\n\n/status: current phase + today’s quest\n/lang: English / Russian\n/unlink: disconnect",
    open: "🌸 Open Petal",
    openHis: "💙 Open his guide",
    herWelcome: "🌸 You’re connected! Your forecast syncs automatically.\n\nNext: Partner tab → “Send the invite to him”.",
    partnerJoined: (name) => `💞 You’re connected with <b>${esc(name)}</b>!

You’ll get 4 alerts per cycle (BUY FLOWERS, comfort mode, date time, romance window) plus her wishes, instantly.

Tap the button below to see her phase and today’s quest anytime.`,
    herPartnerJoined: (name) => `💞 <b>${esc(name)}</b> accepted your invite. He’ll get your alerts and wishes from now on.`,
    waitingForHer: "Invite accepted ✅ You’ll be connected as soon as she opens Petal.",
    inviteTaken: "This invite was already used by someone else. Ask her to reset pairing in Petal (Settings) and send a new one.",
    selfInvite: "That’s your own invite 🙂 Send it to your partner. To test both sides you need two Telegram accounts.",
    pairingReset: (name) => `ℹ️ ${esc(name)} reset pairing in Petal. Ask her for a new invite link to keep getting alerts.`,
    unlinked: "Disconnected. Your data was removed from the bot.",
    unlinkedOther: (name) => `ℹ️ ${esc(name)} disconnected Petal.`,
    notLinked: "You’re not connected yet. Open Petal with the button below.",
    langSet: "Language: English 🇬🇧",
    periodIn: (n) => `Period in ${n} day${n === 1 ? "" : "s"}`,
    periodDay: (n) => `Period day ${n}`,
    late: (n) => `Period late by ${n} day${n === 1 ? "" : "s"}`,
    quest: "Quest",
    sheFeels: "She logged",
    noData: "No cycle data yet: she needs to open Petal once.",
    statusFrom: (name) => `💌 ${esc(name)} shared today’s status`
  },
  ru: {
    help: "Я бот Petal 🌸\n\n<b>Она</b> ведёт цикл в приложении Petal (кнопка ниже).\n<b>Он</b> подключается по ссылке-приглашению из вкладки «Партнёр».\n\n/status: текущая фаза + квест\n/lang: язык\n/unlink: отключиться",
    open: "🌸 Открыть Petal",
    openHis: "💙 Открыть шпаргалку",
    herWelcome: "🌸 Подключено! Прогноз синхронизируется автоматически.\n\nДальше: вкладка «Партнёр» → «Отправить ему приглашение».",
    partnerJoined: (name) => `💞 Вы подключены к <b>${esc(name)}</b>!

Ты будешь получать 4 напоминания за цикл (КУПИ ЦВЕТЫ, режим заботы, свидание, романтика) и её желания — мгновенно.

Кнопка ниже покажет её фазу и квест на сегодня.`,
    herPartnerJoined: (name) => `💞 <b>${esc(name)}</b> принял приглашение. Теперь он будет получать напоминания и твои желания.`,
    waitingForHer: "Приглашение принято ✅ Связь заработает, как только она откроет Petal.",
    inviteTaken: "Это приглашение уже использовал кто-то другой. Попроси её сбросить пару в Petal (Настройки) и отправить новое.",
    selfInvite: "Это твоё собственное приглашение 🙂 Отправь его партнёру. Чтобы проверить обе стороны, нужны два аккаунта Telegram.",
    pairingReset: (name) => `ℹ️ ${esc(name)} сбросила пару в Petal. Попроси новую ссылку-приглашение, чтобы получать напоминания.`,
    unlinked: "Отключено. Данные удалены из бота.",
    unlinkedOther: (name) => `ℹ️ ${esc(name)} отключил(а) Petal.`,
    notLinked: "Ты ещё не подключён(а). Открой Petal кнопкой ниже.",
    langSet: "Язык: русский 🇷🇺",
    periodIn: (n) => `Месячные через ${n} ${ruDays(n)}`,
    periodDay: (n) => `Месячные, день ${n}`,
    late: (n) => `Задержка ${n} ${ruDays(n)}`,
    quest: "Квест",
    sheFeels: "Она отметила",
    noData: "Пока нет данных о цикле: ей нужно один раз открыть Petal.",
    statusFrom: (name) => `💌 ${esc(name)} делится статусом`
  }
};
var L = (o, lang) => o ? o[lang] ?? o.en : "";
var tx = (lang) => T[lang] || T.en;
var esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
var langOf = (u) => (u?.language_code || "").startsWith("ru") ? "ru" : "en";
async function tg(env, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const json2 = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!json2.ok) throw new Error(`${method}: ${json2.description}`);
  return json2.result;
}
async function send(env, chatId, html, button) {
  const body = { chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } };
  if (button && env.MINI_APP_URL) {
    body.reply_markup = { inline_keyboard: [[{ text: button, web_app: { url: env.MINI_APP_URL } }]] };
  }
  try {
    await tg(env, "sendMessage", body);
    return true;
  } catch (e) {
    console.warn(`send ${chatId}: ${e.message}`);
    return false;
  }
}
var getJSON = async (env, key) => {
  const v = await env.PETAL.get(key);
  return v ? JSON.parse(v) : null;
};
var putJSON = (env, key, value) => env.PETAL.put(key, JSON.stringify(value));
var getUser = (env, id) => getJSON(env, `user:${id}`);
var putUser = (env, id, u) => putJSON(env, `user:${id}`, u);
var delUser = (env, id) => env.PETAL.delete(`user:${id}`);
var getCouple = (env, code) => getJSON(env, `couple:${code}`);
var putCouple = (env, c) => putJSON(env, `couple:${c.code}`, { ...c, updatedAt: Date.now() });
var delCouple = (env, code) => env.PETAL.delete(`couple:${code}`);
var newCouple = (code) => ({
  code,
  her: null,
  partner: null,
  cycle: null,
  tz: 0,
  alertHour: 10,
  shareSymptoms: false,
  symptoms: null,
  wishes: [],
  sent: {},
  createdAt: Date.now()
});
function symptomBlock(c, lang, today) {
  if (!c.shareSymptoms || !c.symptoms?.list?.length || !c.symptoms.date) return "";
  const age = diffDays(today, c.symptoms.date);
  if (age < 0 || age > 1) return "";
  const names = c.symptoms.list.map((id) => `${cycleKnowledgeBase_default.symptoms[id]?.emoji || ""} ${L(cycleKnowledgeBase_default.symptoms[id]?.label, lang)}`).join(", ");
  const tips = c.symptoms.list.filter((id) => cycleKnowledgeBase_default.symptoms[id]?.partnerTips?.length).slice(0, 3).map((id) => `→ ${L(cycleKnowledgeBase_default.symptoms[id].partnerTips[0], lang)}`).join("\n");
  return `

<b>${tx(lang).sheFeels}:</b> ${esc(names)}${tips ? `
${esc(tips)}` : ""}`;
}
function statusText(c, lang) {
  const t = tx(lang);
  if (!c?.cycle) return t.noData;
  const today = isoAtOffset(c.tz || 0);
  const st = partnerStatus(c.cycle, today);
  if (!st) return t.noData;
  const ph = cycleKnowledgeBase_default.phases[st.phase];
  const line = st.kind === "late" ? t.late(st.days) : st.kind === "period" ? t.periodDay(st.days) : t.periodIn(st.days);
  const quest = ph.quest.actions.map((a) => `• ${esc(L(a, lang))}`).join("\n");
  return `${ph.emoji} <b>${esc(L(ph.name, lang))}</b>
${line}

<b>${t.quest}:</b>
${quest}${symptomBlock(c, lang, today)}`;
}
function alertText(type, c, lang, predicted) {
  const a = cycleKnowledgeBase_default.alerts[type];
  const title = predicted && a.titlePredicted ? L(a.titlePredicted, lang) : L(a.title, lang);
  const extra = type === "herWarning3" || type === "lateNudge" ? "" : symptomBlock(c, lang, isoAtOffset(c.tz || 0));
  return `<b>${esc(title)}</b>

${esc(L(a.body, lang))}${extra}`;
}
async function dropOldCouple(env, herId, oldCode) {
  const old = await getCouple(env, oldCode);
  if (!old || old.her?.id !== herId) return;
  if (old.partner) {
    await send(env, old.partner.id, tx(old.partner.lang).pairingReset(old.her.name || "❤️"));
    await delUser(env, old.partner.id);
  }
  await delCouple(env, oldCode);
}
async function joinPartner(env, user, code) {
  const lang = (await getUser(env, user.id))?.lang || langOf(user);
  const t = tx(lang);
  if (!/^[a-z0-9]{8}$/.test(code)) return { ok: false, error: "bad_code", message: t.help };
  const c = await getCouple(env, code) || newCouple(code);
  if (c.her?.id === user.id) return { ok: false, error: "self", message: t.selfInvite };
  if (c.partner && c.partner.id !== user.id) return { ok: false, error: "taken", message: t.inviteTaken };
  const prev = await getUser(env, user.id);
  if (prev?.role === "partner" && prev.code !== code) {
    const pc = await getCouple(env, prev.code);
    if (pc?.partner?.id === user.id) {
      pc.partner = null;
      await putCouple(env, pc);
    }
  }
  if (prev?.role === "her") return { ok: false, error: "is_her", message: t.selfInvite };
  const already = c.partner?.id === user.id;
  c.partner = { id: user.id, name: user.first_name || "Him", lang };
  await putCouple(env, c);
  await putUser(env, user.id, { role: "partner", code, lang });
  if (!already) {
    if (c.her) {
      await send(env, user.id, t.partnerJoined(c.her.name || "❤️"), t.openHis);
      await send(env, c.her.id, tx(c.her.lang).herPartnerJoined(c.partner.name), tx(c.her.lang).open);
    } else {
      await send(env, user.id, t.waitingForHer, t.openHis);
    }
  }
  return { ok: true };
}
async function unlink(env, user) {
  const u = await getUser(env, user.id);
  if (!u) return false;
  const c = await getCouple(env, u.code);
  if (c) {
    if (u.role === "her") {
      if (c.partner) {
        await send(env, c.partner.id, tx(c.partner.lang).unlinkedOther(c.her?.name || "❤️"));
        await delUser(env, c.partner.id);
      }
      await delCouple(env, u.code);
    } else {
      if (c.her) await send(env, c.her.id, tx(c.her.lang).unlinkedOther(c.partner?.name || "❤️"));
      c.partner = null;
      await putCouple(env, c);
    }
  }
  await delUser(env, user.id);
  return true;
}
function meResponse(user, u, c) {
  if (!u || !c) return { role: u?.role || null, lang: u?.lang || langOf(user) };
  if (u.role === "her") {
    return { role: "her", code: c.code, lang: u.lang, partner: c.partner ? { name: c.partner.name } : null };
  }
  return {
    role: "partner",
    code: c.code,
    lang: u.lang,
    her: c.her ? { name: c.her.name } : null,
    cycle: c.cycle,
    tz: c.tz,
    shareSymptoms: c.shareSymptoms,
    symptoms: c.shareSymptoms ? c.symptoms : null,
    wishes: (c.wishes || []).slice(-10).reverse()
  };
}
async function hmac(keyBytes, data) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, typeof data === "string" ? new TextEncoder().encode(data) : data));
}
var toHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
async function validateInitData(initData, botToken, now = Date.now()) {
  if (!initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const check = [...params.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = await hmac(new TextEncoder().encode("WebAppData"), botToken);
  const sig = toHex(await hmac(secret, check));
  if (sig !== hash) return null;
  const authDate = Number(params.get("auth_date")) || 0;
  if (now / 1e3 - authDate > INIT_DATA_MAX_AGE) return null;
  try {
    return JSON.parse(params.get("user"));
  } catch {
    return null;
  }
}
var CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, x-telegram-init-data",
  "access-control-max-age": "86400"
};
var json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", ...CORS } });
function cleanCycle(cy) {
  if (!cy || !isValidISO(cy.lastStart) || !isValidISO(cy.nextStart)) return null;
  const num = (v, lo, hi, d) => Math.max(lo, Math.min(hi, Math.round(Number(v) || d)));
  return {
    lastStart: cy.lastStart,
    nextStart: cy.nextStart,
    avgCycle: num(cy.avgCycle, 15, 60, 28),
    avgPeriod: num(cy.avgPeriod, 1, 14, 5),
    luteal: num(cy.luteal, 8, 20, 14)
  };
}
async function api(action, request, env) {
  const user = await validateInitData(request.headers.get("x-telegram-init-data"), env.BOT_TOKEN);
  if (!user?.id) return json({ ok: false, error: "unauthorized" }, 401);
  const body = await request.json().catch(() => ({}));
  const u = await getUser(env, user.id);
  if (action === "me") {
    const c = u ? await getCouple(env, u.code) : null;
    return json({ ok: true, ...meResponse(user, u, c) });
  }
  if (action === "sync") {
    const code = String(body.code || "");
    if (!/^[a-z0-9]{8}$/.test(code)) return json({ ok: false, error: "bad_code" }, 400);
    if (u?.role === "partner") return json({ ok: false, error: "is_partner" }, 409);
    if (u?.role === "her" && u.code !== code) await dropOldCouple(env, user.id, u.code);
    const c = await getCouple(env, code) || newCouple(code);
    if (c.her && c.her.id !== user.id) return json({ ok: false, error: "code_taken" }, 409);
    if (c.partner?.id === user.id) return json({ ok: false, error: "self" }, 409);
    const first = !c.her;
    const lang = body.lang === "ru" ? "ru" : "en";
    c.her = { id: user.id, name: String(body.name || user.first_name || "").slice(0, 30) || "Her", lang };
    c.cycle = cleanCycle(body.cycle) || c.cycle;
    c.tz = Math.max(-720, Math.min(840, Math.round(Number(body.tz) || 0)));
    c.alertHour = Math.max(0, Math.min(23, Math.round(Number(body.alertHour ?? 10))));
    c.shareSymptoms = !!body.shareSymptoms;
    const list = Array.isArray(body.symptoms?.list) ? body.symptoms.list.filter((s) => SYMPTOM_IDS.includes(s)) : [];
    c.symptoms = c.shareSymptoms && isValidISO(body.symptoms?.date) && list.length ? { date: body.symptoms.date, list } : null;
    await putCouple(env, c);
    await putUser(env, user.id, { role: "her", code, lang });
    if (first) {
      await send(env, user.id, tx(lang).herWelcome);
      if (c.partner) {
        await send(env, c.partner.id, tx(c.partner.lang).partnerJoined(c.her.name), tx(c.partner.lang).openHis);
        await send(env, user.id, tx(lang).herPartnerJoined(c.partner.name));
      }
    }
    return json({ ok: true, ...meResponse(user, { role: "her", code, lang }, c) });
  }
  if (action === "wish" || action === "status") {
    if (u?.role !== "her") return json({ ok: false, error: "not_her" }, 403);
    const c = await getCouple(env, u.code);
    if (!c?.partner) return json({ ok: false, error: "no_partner" }, 409);
    const pl = c.partner.lang;
    let text;
    if (action === "status") {
      text = `<b>${tx(pl).statusFrom(c.her?.name || "❤️")}</b>

${statusText(c, pl)}`;
    } else {
      let line;
      let emoji = "💌";
      const w = body.id && cycleKnowledgeBase_default.wants.find((x) => x.id === body.id);
      if (w) {
        line = L(w.text, pl);
        emoji = w.emoji;
      } else {
        line = String(body.text || "").trim().slice(0, 120);
      }
      if (!line) return json({ ok: false, error: "empty" }, 400);
      const title = L(cycleKnowledgeBase_default.alerts.want.title, pl).replace("{name}", (c.her?.name || "").toUpperCase());
      text = `<b>${esc(title)}</b>

${emoji} ${esc(line)}`;
      c.wishes = [...c.wishes || [], { emoji, text: w ? { en: L(w.text, "en"), ru: L(w.text, "ru") } : line, at: Date.now() }].slice(-MAX_WISHES);
      await putCouple(env, c);
    }
    const ok = await send(env, c.partner.id, text, tx(pl).openHis);
    return json({ ok, error: ok ? void 0 : "send_failed" }, ok ? 200 : 502);
  }
  if (action === "prefs") {
    if (!u) return json({ ok: false, error: "not_linked" }, 409);
    const lang = body.lang === "ru" ? "ru" : "en";
    await putUser(env, user.id, { ...u, lang });
    const c = await getCouple(env, u.code);
    if (c) {
      if (u.role === "her" && c.her) c.her.lang = lang;
      if (u.role === "partner" && c.partner) c.partner.lang = lang;
      await putCouple(env, c);
    }
    return json({ ok: true });
  }
  if (action === "join") {
    const r = await joinPartner(env, user, String(body.code || ""));
    if (!r.ok) return json(r, 409);
    const nu = await getUser(env, user.id);
    return json({ ok: true, ...meResponse(user, nu, await getCouple(env, nu.code)) });
  }
  if (action === "unlink") {
    await unlink(env, user);
    return json({ ok: true });
  }
  return json({ ok: false, error: "unknown_action" }, 404);
}
async function onMessage(env, msg) {
  if (msg.chat?.type !== "private" || !msg.text || !msg.from) return;
  const user = msg.from;
  const u = await getUser(env, user.id);
  const lang = u?.lang || langOf(user);
  const t = tx(lang);
  const [cmd, ...rest] = msg.text.trim().split(/\s+/);
  const command = cmd.split("@")[0].toLowerCase();
  const payload = rest.join(" ");
  if (command === "/start" && payload.startsWith("p_")) {
    const r = await joinPartner(env, user, payload.slice(2));
    if (!r.ok) await send(env, user.id, r.message, t.open);
    return;
  }
  if (command === "/status") {
    if (!u) {
      await send(env, user.id, t.notLinked, t.open);
      return;
    }
    await send(env, user.id, statusText(await getCouple(env, u.code), lang), u.role === "partner" ? t.openHis : t.open);
    return;
  }
  if (command === "/lang") {
    const next = lang === "ru" ? "en" : "ru";
    if (u) {
      await putUser(env, user.id, { ...u, lang: next });
      const c = await getCouple(env, u.code);
      if (c) {
        if (u.role === "her" && c.her) c.her.lang = next;
        if (u.role === "partner" && c.partner) c.partner.lang = next;
        await putCouple(env, c);
      }
    }
    await send(env, user.id, tx(next).langSet);
    return;
  }
  if (command === "/unlink" || command === "/stop") {
    const ok = await unlink(env, user);
    await send(env, user.id, ok ? t.unlinked : t.notLinked);
    return;
  }
  await send(env, user.id, t.help, u?.role === "partner" ? t.openHis : t.open);
}
async function runSchedule(env, now = Date.now()) {
  let cursor;
  let sentCount = 0;
  do {
    const page = await env.PETAL.list({ prefix: "couple:", cursor });
    cursor = page.list_complete ? void 0 : page.cursor;
    for (const k of page.keys) {
      const c = await getJSON(env, k.name);
      if (!c?.cycle || !c.her) continue;
      const offset = c.tz || 0;
      const today = isoAtOffset(offset, now);
      const localHour = new Date(now + offset * 6e4).getUTCHours();
      if (localHour < (c.alertHour ?? 10)) continue;
      let changed = false;
      const cycles = forecastFromSync(c.cycle, today, 4);
      for (const al of alertsForDate(today, cycles, { syncedNextStart: c.cycle.nextStart })) {
        const to = al.to === "her" ? c.her : c.partner;
        if (!to) continue;
        const id = `${al.type}:${today}`;
        if (c.sent?.[id]) continue;
        const ok = await send(
          env,
          to.id,
          alertText(al.type, c, to.lang, al.predicted),
          al.to === "her" ? tx(to.lang).open : tx(to.lang).openHis
        );
        if (ok) {
          c.sent = { ...c.sent || {}, [id]: now };
          changed = true;
          sentCount++;
        }
      }
      for (const [key, ts] of Object.entries(c.sent || {})) {
        if (ts < now - 60 * 864e5) {
          delete c.sent[key];
          changed = true;
        }
      }
      if (changed) await putCouple(env, c);
    }
  } while (cursor);
  return sentCount;
}
async function setup(request, env) {
  const url = new URL(request.url);
  if (!env.WEBHOOK_SECRET || url.searchParams.get("key") !== env.WEBHOOK_SECRET) {
    return new Response("Forbidden: open /setup?key=<your WEBHOOK_SECRET>", { status: 403 });
  }
  const results = {};
  const step = async (name, fn) => {
    try {
      results[name] = await fn();
    } catch (e) {
      results[name] = `ERROR: ${e.message}`;
    }
  };
  await step("me", () => tg(env, "getMe", {}).then((m) => `@${m.username}`));
  await step("webhook", () => tg(env, "setWebhook", {
    url: `${url.origin}/webhook`,
    secret_token: env.WEBHOOK_SECRET,
    allowed_updates: ["message"],
    drop_pending_updates: true
  }));
  const cmds = (lang) => [
    { command: "status", description: lang === "ru" ? "Текущая фаза и квест" : "Current phase and today’s quest" },
    { command: "lang", description: lang === "ru" ? "Сменить язык" : "Switch English / Russian" },
    { command: "unlink", description: lang === "ru" ? "Отключиться" : "Disconnect" }
  ];
  await step("commands", () => tg(env, "setMyCommands", { commands: cmds("en") }));
  await step("commands_ru", () => tg(env, "setMyCommands", { commands: cmds("ru"), language_code: "ru" }));
  if (env.MINI_APP_URL) {
    await step("menu_button", () => tg(env, "setChatMenuButton", { menu_button: { type: "web_app", text: "Petal", web_app: { url: env.MINI_APP_URL } } }));
  } else {
    results.menu_button = "skipped: MINI_APP_URL is not set";
  }
  results.kv = env.PETAL ? "ok" : "MISSING: add a KV binding named PETAL";
  const allOk = Object.values(results).every((v) => !String(v).startsWith("ERROR") && !String(v).startsWith("MISSING"));
  return new Response(
    `${allOk ? "✅ Petal bot is set up!" : "⚠️ Something needs attention:"}

${JSON.stringify(results, null, 2)}`,
    { headers: { "content-type": "text/plain; charset=utf-8" } }
  );
}
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    try {
      if (url.pathname === "/webhook" && request.method === "POST") {
        if (request.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
        const update = await request.json().catch(() => null);
        if (update?.message) await onMessage(env, update.message);
        return new Response("ok");
      }
      if (url.pathname.startsWith("/api/") && request.method === "POST") {
        return await api(url.pathname.slice(5), request, env);
      }
      if (url.pathname === "/setup") return await setup(request, env);
      return new Response("Petal bot is running 🌸", { headers: { "content-type": "text/plain; charset=utf-8" } });
    } catch (e) {
      console.error(e);
      if (url.pathname === "/webhook") return new Response("ok");
      return json({ ok: false, error: "server_error" }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runSchedule(env));
  }
};
export {
  index_default as default,
  runSchedule,
  validateInitData
};
